import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Loader2, RefreshCw, Send, ShieldCheck } from 'lucide-react';
import {
  TELEGRAM_BOT_USERNAME,
  TelegramNormalizedProfile,
  TelegramUserData,
  fetchTelegramBotConfig,
  getTelegramMiniAppInitData,
  getTelegramMiniAppUser,
  pollTelegramBotAuthStatus,
  startTelegramBotDeepLinkAuth,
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
}

function isSafeTelegramDeepLink(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname === 't.me';
  } catch {
    return false;
  }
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
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onAuthRef = useRef(onAuth);
  const onWidgetErrorRef = useRef(onWidgetError);

  const [resolvedBotUsername, setResolvedBotUsername] = useState(
    (botUsername || TELEGRAM_BOT_USERNAME).trim().replace(/^@+/, '') || TELEGRAM_BOT_USERNAME
  );
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [miniAppUser, setMiniAppUser] = useState<TelegramNormalizedProfile | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [verifying, setVerifying] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);

  // Bot Deep-Link sign-in state
  const [deepLinkUrl, setDeepLinkUrl] = useState('');
  const [deepLinkToken, setDeepLinkToken] = useState('');
  const [deepLinkStarting, setDeepLinkStarting] = useState(false);
  const [deepLinkWaiting, setDeepLinkWaiting] = useState(false);

  onAuthRef.current = onAuth;
  onWidgetErrorRef.current = onWidgetError;

  const getUnavailableNotice = () =>
    isEn
      ? 'Telegram sign-in is temporarily unavailable. Please try again in a moment or sign in with Gmail / Email.'
      : 'ការចូលតាម Telegram មិនទាន់អាចប្រើបាននៅពេលនេះទេ។ សូមព្យាយាមម្តងទៀតពេលក្រោយ ឬចូលដោយប្រើ Gmail / អ៊ីមែល។';

  useEffect(() => {
    let active = true;
    void fetchTelegramBotConfig().then((cfg) => {
      if (!active) return;
      if (cfg.botUsername) {
        setResolvedBotUsername(cfg.botUsername);
      }
      setServerConfigured(cfg.configured);
    });
    return () => {
      active = false;
    };
  }, [reloadNonce]);

  // Poll server while user completes /start in Telegram bot
  useEffect(() => {
    if (!deepLinkToken || !deepLinkWaiting) return undefined;

    let active = true;
    const poll = async () => {
      const result = await pollTelegramBotAuthStatus(deepLinkToken);
      if (!active) return;
      if (result.status === 'verified' && result.profile) {
        setDeepLinkWaiting(false);
        setDeepLinkToken('');
        setDeepLinkUrl('');
        setStatusNotice('');
        onAuthRef.current(result.profile);
      } else if (result.status === 'expired' || result.status === 'invalid') {
        setDeepLinkWaiting(false);
        setDeepLinkToken('');
        setDeepLinkUrl('');
        setStatusNotice(
          isEn
            ? 'Telegram sign-in session expired. Please try again.'
            : 'វគ្គចូល Telegram ផុតកំណត់ហើយ។ សូមព្យាយាមម្តងទៀត។'
        );
      } else if (result.status === 'unconfigured') {
        setDeepLinkWaiting(false);
        setDeepLinkToken('');
        setDeepLinkUrl('');
        setServerConfigured(false);
        setStatusNotice(getUnavailableNotice());
      }
    };

    const intervalId = window.setInterval(() => {
      void poll();
    }, 2500);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [deepLinkToken, deepLinkWaiting, isEn]);

  useEffect(() => {
    try {
      const tgMiniUser = getTelegramMiniAppUser();
      if (tgMiniUser) {
        setMiniAppUser(tgMiniUser);
        setStatus('ready');
        return;
      }

      // Skip mounting the official iframe widget on unregistered preview/local origins
      // so Telegram's "Bot domain invalid" box is never displayed to users.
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
        if (!user || typeof user.id !== 'number') return;
        setVerifying(true);
        setStatusNotice('');
        const verified = await verifyTelegramWidgetPayload(user);
        setVerifying(false);

        if (verified.ok && verified.profile) {
          onAuthRef.current(verified.profile);
          return;
        }

        if (verified.configured === false) {
          setServerConfigured(false);
          setStatusNotice(getUnavailableNotice());
          return;
        }

        setStatusNotice(
          isEn
            ? 'Could not complete Telegram sign-in. Please try again.'
            : 'មិនអាចបញ្ចប់ការចូល Telegram បានទេ។ សូមព្យាយាមម្តងទៀត។'
        );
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

      // Only reveal the Telegram iframe when oauth.telegram.org reports a real large button height
      // (>= 34px). "Bot domain invalid" renders as a small single-line text iframe (~18-24px)
      // and will remain hidden while falling back cleanly.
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
      }, 4500);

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
  }, [resolvedBotUsername, reloadNonce, isEn]);

  const handleMiniAppContinue = async () => {
    const initData = getTelegramMiniAppInitData();
    if (!initData) {
      setStatusNotice(
        isEn
          ? 'Could not verify your Telegram session. Please try again.'
          : 'មិនអាចផ្ទៀងផ្ទាត់គណនី Telegram របស់អ្នកបានទេ។ សូមព្យាយាមម្តងទៀត។'
      );
      return;
    }
    setVerifying(true);
    setStatusNotice('');
    const result = await verifyTelegramWebAppInitData(initData);
    setVerifying(false);
    if (result.ok && result.profile) {
      onAuth(result.profile);
    } else if (result.configured === false) {
      setServerConfigured(false);
      setStatusNotice(getUnavailableNotice());
    } else {
      setStatusNotice(
        isEn
          ? 'Could not verify your Telegram session. Please try again.'
          : 'មិនអាចផ្ទៀងផ្ទាត់គណនី Telegram របស់អ្នកបានទេ។ សូមព្យាយាមម្តងទៀត។'
      );
    }
  };

  const handleStartBotDeepLink = async () => {
    setDeepLinkStarting(true);
    setStatusNotice('');
    const res = await startTelegramBotDeepLinkAuth();
    setDeepLinkStarting(false);

    if (!res.ok || !res.authToken || !res.deepLink || !isSafeTelegramDeepLink(res.deepLink)) {
      if (res.configured === false) {
        setServerConfigured(false);
      }
      setStatusNotice(getUnavailableNotice());
      return;
    }

    setDeepLinkToken(res.authToken);
    setDeepLinkUrl(res.deepLink);
    setDeepLinkWaiting(true);
  };

  const handleRetry = () => {
    setStatusNotice('');
    setDeepLinkUrl('');
    setDeepLinkToken('');
    setDeepLinkWaiting(false);
    setReloadNonce((n) => n + 1);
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
      {/* 1. Official Telegram Login Widget (revealed only when confirmed healthy; errors handled silently) */}
      {status !== 'fallback' && (
        <div className="min-h-[56px] rounded-xl border border-sky-200 bg-sky-50/60 px-3 py-3 flex flex-col items-center justify-center gap-2 relative overflow-hidden">
          {status === 'loading' && (
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 py-1">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span className={isEn ? 'font-sans' : 'font-khmer'}>
                {isEn ? 'Connecting to Telegram...' : 'កំពុងភ្ជាប់ទៅ Telegram...'}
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
        </div>
      )}

      {/* 2. Clean Direct Bot Sign-In / Fallback Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <Send className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <span className={isEn ? 'font-sans' : 'font-khmer'}>
              {isEn
                ? `Continue via @${resolvedBotUsername}`
                : `បន្តតាម Telegram (@${resolvedBotUsername})`}
            </span>
          </div>
          {serverConfigured && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3" />
              <span>{isEn ? 'Ready' : 'រួចរាល់'}</span>
            </span>
          )}
        </div>

        {!deepLinkUrl ? (
          <button
            type="button"
            id="btn-telegram-bot-deeplink-start"
            disabled={deepLinkStarting || verifying}
            onClick={() => void handleStartBotDeepLink()}
            className={`w-full min-h-[40px] py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${
              isEn ? 'font-sans' : 'font-khmer'
            }`}
          >
            {deepLinkStarting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>
              {isEn
                ? `Connect with @${resolvedBotUsername}`
                : `ភ្ជាប់តាម @${resolvedBotUsername}`}
            </span>
          </button>
        ) : (
          <div className="space-y-2">
            <a
              href={deepLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="link-telegram-bot-deeplink-open"
              className={`w-full min-h-[40px] py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition flex items-center justify-center gap-2 ${
                isEn ? 'font-sans' : 'font-khmer'
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>
                {isEn
                  ? `Open @${resolvedBotUsername} & Tap Start`
                  : `បើក @${resolvedBotUsername} រួចចុច Start`}
              </span>
            </a>

            {deepLinkWaiting && (
              <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-sky-700">
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                <span className={isEn ? 'font-sans' : 'font-khmer'}>
                  {isEn
                    ? 'Waiting for confirmation from Telegram...'
                    : 'កំពុងរង់ចាំការបញ្ជាក់ពី Telegram...'}
                </span>
              </div>
            )}
          </div>
        )}

        {statusNotice && (
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs leading-relaxed flex flex-col gap-2">
            <span className={isEn ? 'font-sans' : 'font-khmer'}>{statusNotice}</span>
            <div>
              <button
                type="button"
                id="btn-telegram-widget-retry"
                onClick={handleRetry}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition cursor-pointer ${
                  isEn ? 'font-sans' : 'font-khmer'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isEn ? 'Try Again' : 'ព្យាយាមម្តងទៀត'}</span>
              </button>
            </div>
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
    </div>
  );
};
