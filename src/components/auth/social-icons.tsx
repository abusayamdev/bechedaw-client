/** Google "G" logo (official multicolor paths), shared by auth screens. */
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.85 0-5.23-1.94-6.09-4.57H2.23v2.85C4.04 20.55 7.64 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.91 14.06c-.22-.66-.35-1.36-.35-2.06s.13-1.4.35-2.06V7.09H2.23C1.49 8.57 1.06 10.23 1.06 12s.43 3.43 1.17 4.91l3.68-2.85z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.64 1 4.04 3.45 2.23 7.09l3.68 2.85c.86-2.63 3.24-4.56 6.09-4.56z"
      />
    </svg>
  );
}

export { GoogleIcon };
