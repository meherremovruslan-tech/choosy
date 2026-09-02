'use client';

/**
 * Google's standard branded sign-in button — deliberately NOT themed to
 * match the app. Google's identity guidelines call for this exact mark
 * (white pill, official four-colour "G", Roboto) regardless of host
 * branding, so it stays recognisable wherever it's placed.
 */
export function GoogleSignInButton({ onClick, label = 'Sign in with Google' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-tap w-full px-3 rounded-md bg-white border border-[#747775] inline-flex items-center justify-center gap-3 text-[14px] font-medium text-[#1f1f1f] hover:bg-[#f8f8f8] active:bg-[#f0f0f0] transition-colors"
      style={{ fontFamily: '"Roboto", Arial, sans-serif' }}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <path fill="#4285F4" d="M17.64 9.204c0-.638-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" />
        <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.181l-2.908-2.259c-.806.54-1.837.859-3.048.859-2.344 0-4.328-1.583-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
        <path fill="#FBBC05" d="M3.964 10.708A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.708V4.960H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.040l3.007-2.332z" />
        <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.96L3.964 7.292C4.672 5.165 6.656 3.58 9 3.58z" />
      </svg>
      {label}
    </button>
  );
}
