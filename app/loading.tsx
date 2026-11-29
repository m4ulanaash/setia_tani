export default function Loading() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center">
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-primary-teal/20 border-t-primary-teal"
        role="status"
        aria-label="Memuat"
      />
    </div>
  );
}
