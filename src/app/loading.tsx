export default function Loading() {
  return (
    <div className="container-page py-10">
      <div className="max-w-md space-y-4">
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-10 w-72" />
        <div className="skeleton h-24 w-full" />
      </div>
    </div>
  );
}
