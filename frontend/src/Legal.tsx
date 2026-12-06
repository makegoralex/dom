import { useState } from 'react';
import type { FormEvent } from 'react';
import './legal.css';

export const POLICY = '/privacy-policy';
const VERSION = '2026-10-29';

const services: Record<string, number> = {
  dveri: 5, zabory: 12, 'vyvoz-musora': 13, 'otsenka-nedvizhimosti': 14,
  lestnitsy: 15, mezhevanie: 16, fundament: 17, skvazhiny: 18, 'styazhka-pola': 19,
  'plastikovye-okna': 20, svai: 21, 'ipoteka-oformlenie': 22, besedki: 23,
  elektromontazh: 24, konditsionery: 25, dizainer: 26, strahovanie: 27,
  septik: 28, 'umnyy-dom': 29, 'interernoe-ozelenenie': 30, remont: 31,
  'landshaftnyy-dizayn': 32, 'proektirovanie-teplogazosnabzheniya-i-ventilyatsii': 33
};

function documentForPath() {
  const [, page, section] = window.location.pathname.split('/');
  if (page === 'services') return services[section];
  if (page === 'dveri') return 5;
  if (page === 'chany') return 6;
  if (page === 'furniture') return 10;
  if (page === 'design') return 11;
  if (page === 'mortgage-calculator') return 22;
  if (page === 'lands' && section === 'lesnoe-ozero') return 34;
}

export function PrivacyConsent({ document: explicitDocument, generic = false }: { document?: number; generic?: boolean } = {}) {
  const document = generic ? undefined : explicitDocument ?? documentForPath();
  const mailing = document === 2 || document === 11 ? 2 : 1;
  return (
    <div className="legal-consents">
      <label className="privacy-consent">
        <input type="checkbox" name="personalDataConsent" value={document ?? 'general'} required />
        <span>Я {document ? <a href={`/legal/consent-${document}.html`} target="_blank" rel="noopener noreferrer">согласен</a> : 'согласен'} на обработку персональных данных, с условиями <PolicyLink>Политики обработки персональных данных ООО «Евтения»</PolicyLink></span>
      </label>
      <label className="privacy-consent">
        <input type="checkbox" name="privacyPolicyConsent" value={VERSION} required />
        <span>Я согласен с условиями <PolicyLink>Политики обработки Персональных данных ООО «Евтения»</PolicyLink></span>
      </label>
      {document && <label className="privacy-consent">
        <input type="checkbox" name="mailingConsent" value={mailing} />
        <span>Я даю <a href={`/legal/mailing-${mailing}.html`} target="_blank" rel="noopener noreferrer">согласие на получение рассылки рекламных сообщений от ООО «Евтения»</a> и согласен с условиями <PolicyLink>Политики обработки персональных данных ООО «Евтения»</PolicyLink></span>
      </label>}
    </div>
  );
}

function PolicyLink({ children }: { children: string }) {
  return <a href={POLICY} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export function readConsent(event: FormEvent) {
  const form = event.currentTarget as HTMLFormElement;
  const checkedValue = (name: string) => {
    const input = form.elements.namedItem(name) as HTMLInputElement | null;
    return input?.checked ? input.value : null;
  };
  return {
    version: checkedValue('privacyPolicyConsent'),
    personalData: checkedValue('personalDataConsent'),
    mailing: checkedValue('mailingConsent')
  };
}

const ANALYTICS_KEY = 'evtenia-analytics-consent-v2';
let analyticsAllowed = false;
try { analyticsAllowed = window.localStorage.getItem(ANALYTICS_KEY) === 'accepted'; } catch { /* Storage is optional. */ }

export function hasAnalyticsConsent() {
  return analyticsAllowed;
}

export function CookieNotice() {
  const [visible, setVisible] = useState(!analyticsAllowed);

  const choose = (accepted: boolean) => {
    analyticsAllowed = accepted;
    try {
      if (accepted) window.localStorage.setItem(ANALYTICS_KEY, 'accepted');
      else window.localStorage.removeItem(ANALYTICS_KEY);
    } catch { /* The choice still applies on this page. */ }
    window.dispatchEvent(new Event('evtenia:analytics-consent'));
    setVisible(false);
  };

  if (!visible) return null;
  return <aside className="cookie-notice" aria-label="Использование cookie и Яндекс.Метрики">
    <p>Продолжая использовать сайт, Вы соглашаетесь с обработкой персональных данных, собираемых с использованием <a href="/privacy-policy#cookies">cookie</a> и метрической программы <a href="/privacy-policy#metrika">Яндекс.Метрика</a>, в целях аналитики посещаемости сайта в соответствии с <a href={POLICY}>Политикой обработки персональных данных</a>.</p>
    <div className="cookie-notice-actions">
      <button type="button" onClick={() => choose(true)}>Согласен</button>
      <button type="button" onClick={() => choose(false)}>Не согласен</button>
    </div>
  </aside>;
}
