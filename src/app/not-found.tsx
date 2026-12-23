import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="min-h-dvh p-2 sm:p-3">
      <div className="panel grid min-h-[calc(100dvh-1.5rem)] place-content-center justify-items-center px-6 text-center">
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.03] tracking-[-0.03em]">This page ranks nowhere.</h1>
        <p className="mt-5 text-lg text-white/80">The address does not exist.</p>
        <Link href="/" className="btn btn-light mt-8">
          <span>Back to Contested</span>
        </Link>
      </div>
    </main>
  )
}
