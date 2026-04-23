import Link from "next/link";

export default function ListNotFound({ message }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="mb-8 relative">
          <div className="w-32 h-32 mx-auto bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 50 50" className="text-primary/50"><path fill="currentColor" d="M25.562 2.966L0 21h6v22h4V28h8v15h27V21h5L25.562 2.966zM42 37H23v-9h19v9zm0-12H9v-8h33v8zm-2-6v4H11v-4h29m1-1H10v6h31v-6z"/></svg>
          </div>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-gradient-primary mb-3">{message}</h2>
        <p className="text-muted-foreground text-lg mb-8">Check back soon or browse our marketplace for great deals</p>
        <Link 
          href="/" 
          className="inline-block bg-gradient-to-r from-primary via-indigo-500 to-secondary text-white font-bold py-3 px-8 rounded-2xl hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-1"
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}