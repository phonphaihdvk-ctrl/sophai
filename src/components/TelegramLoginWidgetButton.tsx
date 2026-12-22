import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Loader2, RefreshCw, Send } from 'lucide-react';
import {
  TELEGRAM_BOT_USERNAME,
  TelegramNormalizedProfile,
  TelegramUserData,
  fetchTelegramBotConfig,
  getTelegramMiniAppInitData,
  getTelegramMiniAppUser,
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
  const [miniAppUser, setMiniAppUser] = useState<TelegramNormalizedProfile | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [verifying, setVerifying] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');
  const [reloadNonce, setReloadNonce] = useState(0);

  onAuthRef.current = onAuth;
  onWidgetErrorRef.current = onWidgetError;

  const getUnavailableNotice = () =>
    isEn
      ? 'Telegram sign-in is temporarily unavailable right now. Please try again shortly or sign in with Gmail / Email.'
      : 'ការចូលតាម Telegram មិនទាន់អាចប្រើបាននៅពេលនេះទេ។ សូមព្យាយាមម្តងទៀតពេលក្រោយ ឬចូលដោយប្រើ Gmail / អ៊ីមែល។';

  useEffect(() => {
    let active = true;
    void fetchTelegramBotConfig().then((cfg) => {
      if (!active) return;
      if (cfg.botUsername) {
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
      setStatusNotice(getUnavailableNotice());
    } else {
      setStatusNotice(
        isEn
          ? 'Could not verify your Telegram session. Please try again.'
          : 'មិនអាចផ្ទៀងផ្ទាត់គណនី Telegram របស់អ្នកបានទេ។ សូមព្យាយាមម្តងទៀត។'
      );
    }
  };

  const handleFallbackLoginClick = () => {
    if (canAttemptTelegramWidget()) {
      setStatusNotice('');
      setReloadNonce((n) => n + 1);
      return;
    }
    setStatusNotice(getUnavailableNotice());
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
            onClick={handleFallbackLoginClick}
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
    </div>
  );
};
