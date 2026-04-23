export default function AboutUs() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Hero Section */}
      <div className="max-w-6xl mx-auto mt-[80px] px-4 py-12">
        <div className="bg-gradient-to-r from-primary via-indigo-500 to-secondary rounded-3xl shadow-2xl p-12 text-white overflow-hidden relative mb-12">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="relative z-10">
            <h1 className="text-5xl font-bold mb-4">About Provertos</h1>
            <p className="text-xl text-white/90">Revolutionizing peer-to-peer marketplace with trust, simplicity, and human connection.</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-12">
          {/* Introduction Section */}
          <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 md:p-12 border border-primary/10 dark:border-primary/20">
            <h2 className="text-3xl font-bold text-gradient-primary mb-6">Our Vision</h2>
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
              Imagine a world where you can effortlessly connect with others who share your passions, interests, and unique offerings. That&apos;s precisely what Provertos aims to accomplish. Our story is one of cutting out the clutter, embracing simplicity, and celebrating the human touch in every transaction.
            </p>
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              We believe in empowering individuals to buy and sell directly, without intermediaries taking a cut or adding friction to the process.
            </p>
          </section>

          {/* What Makes Us Different Section */}
          <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 md:p-12 border border-primary/10 dark:border-primary/20">
            <h2 className="text-3xl font-bold text-gradient-primary mb-8">What Makes Us Different</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1 */}
              <div className="bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-slate-700/50 dark:to-slate-700/30 rounded-2xl p-6 border-l-4 border-primary hover:shadow-lg transition-all duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <div className="bg-gradient-to-br from-primary to-secondary rounded-full p-3 text-white flex-shrink-0">
                    <span className="text-2xl">💰</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">No Middleman</h3>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-400">Say goodbye to hefty commissions and hidden fees. With Provertos, you get to keep what&apos;s rightfully yours.</p>
              </div>

              {/* Card 2 */}
              <div className="bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-slate-700/50 dark:to-slate-700/30 rounded-2xl p-6 border-l-4 border-secondary hover:shadow-lg transition-all duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <div className="bg-gradient-to-br from-primary to-secondary rounded-full p-3 text-white flex-shrink-0">
                    <span className="text-2xl">🤝</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Personal Connections</h3>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-400">Connect directly with your buyers or sellers and build trust. Provertos is a space where genuine relationships are formed.</p>
              </div>

              {/* Card 3 */}
              <div className="bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-slate-700/50 dark:to-slate-700/30 rounded-2xl p-6 border-l-4 border-primary hover:shadow-lg transition-all duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <div className="bg-gradient-to-br from-primary to-secondary rounded-full p-3 text-white flex-shrink-0">
                    <span className="text-2xl">🌍</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Local or Global</h3>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-400">Whether you&apos;re looking for a hidden gem in your neighborhood or seeking a rare find from across the globe, Provertos brings the world to your doorstep.</p>
              </div>

              {/* Card 4 */}
              <div className="bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-slate-700/50 dark:to-slate-700/30 rounded-2xl p-6 border-l-4 border-secondary hover:shadow-lg transition-all duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <div className="bg-gradient-to-br from-primary to-secondary rounded-full p-3 text-white flex-shrink-0">
                    <span className="text-2xl">✨</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">User-Centric Design</h3>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-400">Our user-friendly platform is designed with you in mind. We&apos;ve stripped away the complexities to make your experience smooth and enjoyable.</p>
              </div>

              {/* Card 5 */}
              <div className="bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-slate-700/50 dark:to-slate-700/30 rounded-2xl p-6 border-l-4 border-primary hover:shadow-lg transition-all duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <div className="bg-gradient-to-br from-primary to-secondary rounded-full p-3 text-white flex-shrink-0">
                    <span className="text-2xl">🔒</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Safety &amp; Security</h3>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-400">Rest easy with our secure messaging system and vigilant moderation. We&apos;re committed to ensuring that your interactions are safe and secure.</p>
              </div>

              {/* Card 6 */}
              <div className="bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-slate-700/50 dark:to-slate-700/30 rounded-2xl p-6 border-l-4 border-secondary hover:shadow-lg transition-all duration-300">
                <div className="flex items-start gap-4 mb-4">
                  <div className="bg-gradient-to-br from-primary to-secondary rounded-full p-3 text-white flex-shrink-0">
                    <span className="text-2xl">🌱</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Green Initiatives</h3>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-400">We&apos;re not just a marketplace; we&apos;re stewards of the environment. Join us in promoting sustainable practices and responsible consumption.</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}