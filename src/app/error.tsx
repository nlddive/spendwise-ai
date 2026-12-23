"use client";
export default function Error({ reset }: { reset: () => void }) { return <p role="alert">Something went wrong. <button onClick={reset}>Try again</button></p>; }
