import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ExternalLink, KeyRound, Loader2, RefreshCw, Send } from 'lucide-react';
import {
  TELEGRAM_BOT_USERNAME,
  TelegramNormalizedProfile,
  TelegramUserData,
  fetchTelegramBotConfig,
  formatTelegramVerificationError,
  getTelegramMiniAppInitData,
  getTelegramMiniAppUser,
  sendTelegramOtp,
  verifyTelegramOtp,
  verifyTelegramWebAppInitData,
  verifyTelegramWidgetPayload,
} from '../utils/telegramAuth';

export type TelegramWidgetUser = TelegramUserData;

declare global {
  interface Window {
    onTelegramAuth?: (user: TelegramUserData) => void;
  }
}

interface TelegramLoginWidgetButtonProps {
  botUsername?: string;
  isEn: boolean;
  onAuth: (profile: TelegramNormalizedProfile) => void;
  onWidgetError?: () => void;
  showDetailedVerificationError?: boolean;
  onVerificationError?: (errorDetail: string, httpStatus?: number) => void;
}

function canAttemptTelegramWidget(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    // Embedded preview iframes cannot render the official Telegram Login Widget reliably
    if (window.self !== window.top) return false;
    const host = (window.location.hostname || '').toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.endsWith('.run.app')
    ) {
      return false;
    }
    return window.location.protocol === 'https:';
  } catch {
    return false;
  }
}

export const TelegramLoginWidgetButton: React.FC<TelegramLoginWidgetButtonProps> = ({
  botUsername = TELEGRAM_BOT_USERNAME,
  isEn,
  onAuth,
  onWidgetError,
  showDetailedVerificationError = true,
  onVerificationError,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onAuthRef = useRef(onAuth);
  const onWidgetErrorRef = useRef(onWidgetError);
  const onVerificationErrorRef = useRef(onVerificationError);
  const showDetailedErrorRef = useRef(showDetailedVerificationError);

  const [resolvedBotUsername, setResolvedBotUsername] = useState(
    (botUsername || TELEGRAM_BOT_USERNAME).trim().replace(/^@+/, '') || TELEGRAM_BOT_USERNAME
  );
  const [miniAppUser, setMiniAppUser] = useState<TelegramNormalizedProfile | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [verifying, setVerifying] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);

  // 5-digit Telegram Bot OTP state
  const [showOtpPanel, setShowOtpPanel] = useState(false);
  const [otpChatInput, setOtpChatInput] = useState('');
  const [otpCodeInput, setOtpCodeInput] = useState('');
  const [otpChallenge, setOtpChallenge] = useState('');
  const [otpExpiresAt, setOtpExpiresAt] = useState<number | null>(null);
  const [otpRemainingSec, setOtpRemainingSec] = useState(0);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpSuccessBanner, setOtpSuccessBanner] = useState('');

  onAuthRef.current = onAuth;
  onWidgetErrorRef.current = onWidgetError;
  onVerificationErrorRef.current = onVerificationError;
  showDetailedErrorRef.current = showDetailedVerificationError;

  useEffect(() => {
    if (!otpExpiresAt) {
      setOtpRemainingSec(0);
      return undefined;
    }
    const tick = () => {
      const diff = Math.max(0, otpExpiresAt - Math.floor(Date.now() / 1000));
      setOtpRemainingSec(diff);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [otpExpiresAt]);

  const reportDetailedError = (detail: string, httpStatus?: number) => {
    if (onVerificationErrorRef.current) {
      setStatusNotice('');
      onVerificationErrorRef.current(detail, httpStatus);
    } else {
      setStatusNotice(detail);
    }
  };

  useEffect(() => {
    const cleanProp = (botUsername || '').trim().replace(/^@+/, '');
    if (cleanProp) {
      setResolvedBotUsername(cleanProp);
    }
  }, [botUsername]);

  useEffect(() => {
    // Only query Express /api/telegram/config on local/dev/run.app origins;
    // Netlify static + Functions deployments use VITE_TELEGRAM_BOT_USERNAME / default bot username directly.
    if (typeof window !== 'undefined') {
      const host = (window.location.hostname || '').toLowerCase();
      if (host.endsWith('.netlify.app')) {
        return undefined;
      }
    }
    let active = true;
    void fetchTelegramBotConfig().then((cfg) => {
      if (!active) return;
      if (cfg.botUsername && cfg.httpStatus === 200) {
        setResolvedBotUsername(cfg.botUsername);
      }
    });
    return () => {
      active = false;
    };
  }, [reloadNonce]);

  useEffect(() => {
    try {
      const tgMiniUser = getTelegramMiniAppUser();
      if (tgMiniUser) {
        setMiniAppUser(tgMiniUser);
        setStatus('ready');
        return;
      }

      // Skip mounting the iframe on unregistered preview/local origins
      // so Telegram's "Bot domain invalid" box never appears to users.
      if (!canAttemptTelegramWidget()) {
        setStatus('fallback');
        return;
      }

      const container = containerRef.current;
      if (!container || typeof document === 'undefined' || typeof window === 'undefined') {
        setStatus('fallback');
        onWidgetErrorRef.current?.();
        return;
      }

      setStatus('loading');

      try {
        container.replaceChildren();
        document.querySelectorAll('iframe[id^="telegram-login-"]').forEach((iframe) => {
          iframe.parentNode?.removeChild(iframe);
        });
      } catch {
        // ignore DOM cleanup errors
      }

      const handleTelegramAuth = async (user: TelegramUserData) => {
        const numericId = user ? Number(user.id) : NaN;
        if (!user || !Number.isFinite(numericId) || numericId <= 0) {
          reportDetailedError('Invalid Telegram widget payload: missing numeric user id.');
          return;
        }
        setVerifying(true);
        setStatusNotice('');
        onVerificationErrorRef.current?.('');
        const verified = await verifyTelegramWidgetPayload({
          ...user,
          id: numericId,
        });
        setVerifying(false);

        if (verified.ok && verified.profile) {
          onAuthRef.current(verified.profile);
          return;
        }

        const detail = formatTelegramVerificationError(verified);
        reportDetailedError(detail, verified.httpStatus);
      };

      try {
        window.onTelegramAuth = (user: TelegramUserData) => {
          void handleTelegramAuth(user);
        };
      } catch {
        // ignore global assignment errors
      }

      let mounted = true;
      let widgetConfirmedHealthy = false;

      // Only reveal the Telegram iframe once oauth.telegram.org reports a real button height
      // (>= 34px). Smaller text-only error frames remain hidden silently.
      const handleWidgetMessage = (event: MessageEvent) => {
        if (!mounted || event.origin !== 'https://oauth.telegram.org') return;
        try {
          const payload = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
          if (payload && payload.event === 'resize') {
            const h = Number(payload.height || 0);
            const w = Number(payload.width || 0);
            if (h >= 34 && w >= 140) {
              widgetConfirmedHealthy = true;
              setStatus('ready');
            } else if (h > 0 && h < 34) {
              widgetConfirmedHealthy = false;
              setStatus('fallback');
              onWidgetErrorRef.current?.();
            }
          }
        } catch {
          // ignore malformed postMessage payloads
        }
      };

      window.addEventListener('message', handleWidgetMessage);

      const script = document.createElement('script');
      script.src = 'https://telegram.org/js/telegram-widget.js?22';
      script.async = true;
      script.setAttribute('data-telegram-login', resolvedBotUsername);
      script.setAttribute('data-size', 'large');
      script.setAttribute('data-radius', '12');
      script.setAttribute('data-userpic', 'true');
      script.setAttribute('data-request-access', 'write');
      script.setAttribute('data-onauth', 'onTelegramAuth(user)');

      const timeoutId = window.setTimeout(() => {
        if (!mounted) return;
        if (!widgetConfirmedHealthy) {
          setStatus('fallback');
          onWidgetErrorRef.current?.();
        }
      }, 8000);

      script.onerror = () => {
        if (!mounted) return;
        window.clearTimeout(timeoutId);
        setStatus('fallback');
        onWidgetErrorRef.current?.();
      };

      container.appendChild(script);

      return () => {
        mounted = false;
        try {
          window.removeEventListener('message', handleWidgetMessage);
          window.clearTimeout(timeoutId);
          delete window.onTelegramAuth;
          container.replaceChildren();
        } catch {
          // ignore cleanup errors
        }
      };
    } catch {
      setStatus('fallback');
      onWidgetErrorRef.current?.();
      return undefined;
    }
  }, [resolvedBotUsername, reloadNonce]);

  const handleMiniAppContinue = async () => {
    const initData = getTelegramMiniAppInitData();
    if (!initData) {
      reportDetailedError('Missing Telegram Mini App initData payload.');
      return;
    }
    setVerifying(true);
    setStatusNotice('');
    onVerificationErrorRef.current?.('');
    const result = await verifyTelegramWebAppInitData(initData);
    setVerifying(false);
    if (result.ok && result.profile) {
      onAuth(result.profile);
      return;
    }
    const detail = formatTelegramVerificationError(result);
    reportDetailedError(detail, result.httpStatus);
  };

  const handleFallbackLoginClick = async () => {
    if (canAttemptTelegramWidget()) {
      setStatusNotice('');
      onVerificationErrorRef.current?.('');
      setReloadNonce((n) => n + 1);
      return;
    }

    const origin = typeof window !== 'undefined' ? window.location.origin : 'this domain';
    reportDetailedError(
      `Telegram Login Widget cannot load on ${origin} (embedded preview or unregistered bot domain). Open the app directly on https://phhaiangkoreglish.netlify.app with @${resolvedBotUsername}.`
    );
  };

  if (miniAppUser) {
    return (
      <div className="space-y-2.5">
        <button
          type="button"
          id="btn-telegram-miniapp-continue"
          disabled={verifying}
          onClick={() => void handleMiniAppContinue()}
          className="w-full p-3 rounded-xl border border-sky-300 bg-sky-50/80 hover:bg-sky-100/70 transition flex items-center justify-between gap-3 cursor-pointer touch-manipulation disabled:opacity-60"
        >
          <div className="flex items-center gap-2.5 min-w-0 text-left">
            {miniAppUser.avatarUrl ? (
              <img
                src={miniAppUser.avatarUrl}
                alt={miniAppUser.fullName}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-sky-300 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-sky-600 text-white flex items-center justify-center shrink-0">
                <Send className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#0f172a] truncate">{miniAppUser.fullName}</div>
              <div className="text-[11px] font-mono text-sky-700 truncate">{miniAppUser.identifier}</div>
            </div>
          </div>
          {verifying ? (
            <Loader2 className="w-4 h-4 text-sky-700 animate-spin shrink-0" />
          ) : (
            <ArrowRight className="w-4 h-4 text-sky-700 shrink-0" />
          )}
        </button>

        {statusNotice && (
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs leading-relaxed">
            <span className={isEn ? 'font-sans' : 'font-khmer'}>{statusNotice}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Official Telegram Login Widget (sole button when ready; silent fallback button otherwise) */}
      <div className="min-h-[56px] rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-3 flex flex-col items-center justify-center gap-2.5 relative overflow-hidden">
        {status === 'loading' && (
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 py-1">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span className={isEn ? 'font-sans' : 'font-khmer'}>
              {isEn ? 'Loading Telegram Login...' : 'កំពុងផ្ទុកផ្ទាំងចូល Telegram...'}
            </span>
          </div>
        )}

        <div
          ref={containerRef}
          id="telegram-widget-container"
          className={
            status === 'ready'
              ? 'flex items-center justify-center w-full min-h-[40px]'
              : 'h-0 w-0 overflow-hidden opacity-0 pointer-events-none absolute'
          }
        />

        {status === 'fallback' && (
          <button
            type="button"
            id="btn-telegram-login-fallback"
            disabled={verifying}
            onClick={() => void handleFallbackLoginClick()}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-xl bg-[#54a9eb] hover:bg-[#3f9be2] active:scale-[0.99] text-white text-sm font-semibold shadow-xs transition cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'Log in with Telegram' : 'ចូលជាមួយ Telegram'}</span>
          </button>
        )}

        {statusNotice && (
          <div className="w-full p-2.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs leading-relaxed flex flex-col items-center gap-2 text-center">
            <span className={isEn ? 'font-sans' : 'font-khmer'}>{statusNotice}</span>
            <button
              type="button"
              id="btn-telegram-widget-retry"
              onClick={() => {
                setStatusNotice('');
                setReloadNonce((n) => n + 1);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition cursor-pointer ${
                isEn ? 'font-sans' : 'font-khmer'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Retry' : 'ព្យាយាមម្តងទៀត'}</span>
            </button>
          </div>
        )}
      </div>

      {verifying && (
        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-indigo-700">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className={isEn ? 'font-sans' : 'font-khmer'}>
            {isEn ? 'Verifying Telegram account...' : 'កំពុងផ្ទៀងផ្ទាត់គណនី Telegram...'}
          </span>
        </div>
      )}

      {/* Clean 5-Digit Telegram Bot OTP Option */}
      <div className="pt-1 border-t border-slate-200/80">
        {!showOtpPanel ? (
          <button
            type="button"
            id="btn-toggle-telegram-otp"
            onClick={() => {
              setShowOtpPanel(true);
              setStatusNotice('');
              onVerificationErrorRef.current?.('');
            }}
            className={`w-full py-2 px-3 rounded-xl border border-slate-200 hover:border-sky-300 bg-white hover:bg-sky-50/50 text-slate-700 hover:text-sky-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              isEn ? 'font-sans' : 'font-khmer'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <span>
              {isEn ? 'Or verify with 5-digit Telegram OTP' : 'ឬផ្ទៀងផ្ទាត់ដោយលេខកូដ OTP ៥ ខ្ទង់តាម Telegram'}
            </span>
          </button>
        ) : (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <KeyRound className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span className={isEn ? 'font-sans' : 'font-khmer'}>
                  {isEn ? '5-Digit Telegram OTP' : 'លេខកូដ OTP ៥ ខ្ទង់តាម Telegram'}
                </span>
              </div>
              <a
                href={`https://t.me/${resolvedBotUsername}?start=otp`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:text-sky-700 hover:underline"
              >
                <span>@{resolvedBotUsername}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {!otpChallenge ? (
              <div className="space-y-2.5">
                <p className={`text-[11px] text-slate-600 leading-relaxed ${isEn ? 'font-sans' : 'font-khmer'}`}>
                  {isEn
                    ? `1) Open @${resolvedBotUsername} and press Start. 2) Enter your Telegram Chat ID (or @username) to receive your 5-digit OTP.`
                    : `១) បើក @${resolvedBotUsername} ហើយចុច Start។ ២) បញ្ចូល Telegram Chat ID (ឬ @username) ដើម្បីទទួលលេខកូដ OTP ៥ ខ្ទង់។`}
                </p>

                <input
                  id="input-telegram-otp-chatid"
                  type="text"
                  autoComplete="off"
                  value={otpChatInput}
                  onChange={(e) => setOtpChatInput(e.target.value)}
                  placeholder={isEn ? 'Telegram Chat ID or @username' : 'Telegram Chat ID ឬ @username'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />

                <button
                  type="button"
                  id="btn-send-telegram-otp"
                  disabled={otpSending}
                  onClick={async () => {
                    setOtpSending(true);
                    setOtpSuccessBanner('');
                    setStatusNotice('');
                    onVerificationErrorRef.current?.('');
                    const res = await sendTelegramOtp(otpChatInput);
                    setOtpSending(false);
                    if (!res.ok || !res.challenge) {
                      reportDetailedError(formatTelegramVerificationError(res), res.httpStatus);
                      return;
                    }
                    setOtpChallenge(res.challenge);
                    setOtpExpiresAt(res.expiresAt || Math.floor(Date.now() / 1000) + 300);
                    setOtpCodeInput('');
                    setOtpSuccessBanner(
                      isEn
                        ? '5-digit OTP sent to your Telegram! Enter it below.'
                        : 'បានផ្ញើលេខកូដ OTP ៥ ខ្ទង់ទៅ Telegram របស់អ្នករួចហើយ! សូមបញ្ចូលខាងក្រោម។'
                    );
                  }}
                  className={`w-full py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer disabled:opacity-60 ${
                    isEn ? 'font-sans' : 'font-khmer'
                  }`}
                >
                  {otpSending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {otpSending
                      ? isEn
                        ? 'Sending OTP...'
                        : 'កំពុងផ្ញើ OTP...'
                      : isEn
                      ? 'Send 5-Digit OTP'
                      : 'ផ្ញើលេខកូដ OTP ៥ ខ្ទង់'}
                  </span>
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {otpSuccessBanner && (
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className={isEn ? 'font-sans' : 'font-khmer'}>{otpSuccessBanner}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-slate-600">
                  <span className={isEn ? 'font-sans' : 'font-khmer'}>
                    {isEn ? 'Enter 5-digit code' : 'បញ្ចូលលេខកូដ ៥ ខ្ទង់'}
                  </span>
                  <span className="font-mono font-bold text-sky-700">
                    {otpRemainingSec > 0
                      ? `${Math.floor(otpRemainingSec / 60)}:${String(otpRemainingSec % 60).padStart(2, '0')}`
                      : isEn
                      ? 'Expired'
                      : 'ផុតកំណត់'}
                  </span>
                </div>

                <input
                  id="input-telegram-otp-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  autoComplete="one-time-code"
                  value={otpCodeInput}
                  onChange={(e) => setOtpCodeInput(e.target.value.replace(/[^0-9]/g, '').slice(0, 5))}
                  placeholder="12345"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-center text-base font-mono font-bold tracking-[0.4em] text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpChallenge('');
                      setOtpExpiresAt(null);
                      setOtpCodeInput('');
                      setOtpSuccessBanner('');
                      onVerificationErrorRef.current?.('');
                    }}
                    className={`flex-1 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer ${
                      isEn ? 'font-sans' : 'font-khmer'
                    }`}
                  >
                    {isEn ? 'Back' : 'ត្រឡប់'}
                  </button>
                  <button
                    type="button"
                    id="btn-verify-telegram-otp"
                    disabled={otpVerifying || otpCodeInput.length !== 5}
                    onClick={async () => {
                      setOtpVerifying(true);
                      setStatusNotice('');
                      onVerificationErrorRef.current?.('');
                      const verified = await verifyTelegramOtp(otpCodeInput, otpChallenge);
                      setOtpVerifying(false);
                      if (verified.ok && verified.profile) {
                        setOtpChallenge('');
                        setOtpCodeInput('');
                        setOtpExpiresAt(null);
                        onAuthRef.current(verified.profile);
                        return;
                      }
                      reportDetailedError(
                        formatTelegramVerificationError(verified),
                        verified.httpStatus
                      );
                    }}
                    className={`flex-2 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition cursor-pointer disabled:opacity-60 ${
                      isEn ? 'font-sans' : 'font-khmer'
                    }`}
                  >
                    {otpVerifying ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {otpVerifying
                        ? isEn
                          ? 'Verifying...'
                          : 'កំពុងផ្ទៀងផ្ទាត់...'
                        : isEn
                        ? 'Verify OTP'
                        : 'ផ្ទៀងផ្ទាត់ OTP'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
