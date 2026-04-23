export default function FAQ() {
  const faqs = [
    {
      question: "What is Provertos?",
      answer: "Provertos is a peer-to-peer marketplace where individuals can buy and sell items directly with each other, without the involvement of a third party. We provide a safe, secure, and user-friendly platform for genuine connections and transactions."
    },
    {
      question: "How can I get started?",
      answer: "Getting started is easy! Simply create an account, verify your email, and you're ready to go. You can either list your items for sale or start browsing and making purchases from other sellers."
    },
    {
      question: "Is Provertos free to use?",
      answer: "Yes, Provertos is completely free to use. We don't charge any listing fees, commission fees, or hidden charges. You get to keep 100% of your earnings."
    },
    {
      question: "How do I list an item for sale?",
      answer: "Navigate to the 'Create' page, fill in the item details (name, description, price, images, location, etc.), and click 'Post Item'. Your item will be live immediately and visible to all buyers on the platform."
    },
    {
      question: "How do I contact a seller?",
      answer: "Click on any item listing and hit the 'Message' button. This will open a secure chat window where you can communicate directly with the seller and negotiate the deal."
    },
    {
      question: "Is my personal information safe?",
      answer: "Yes! We use industry-standard encryption and security protocols to protect your data. We never share your personal information with third parties without your consent."
    },
    {
      question: "How do I report a problematic listing or user?",
      answer: "If you encounter any inappropriate content or suspicious behavior, you can report it directly from the listing or user profile. Our moderation team reviews all reports promptly."
    },
    {
      question: "Can I edit my listing after posting?",
      answer: "Yes! You can edit any of your listings at any time. Click on the item, hit 'Edit Item', make your changes, and save them."
    },
    {
      question: "What payment methods are supported?",
      answer: "Provertos is a marketplace platform - payment methods are agreed upon directly between buyers and sellers. You can choose cash, bank transfer, digital wallets, or any method that works for both parties."
    },
    {
      question: "How do I delete a sold item?",
      answer: "For your own safety and to help other users, please mark items as 'Sold' instead of just deleting them. You can edit your listing and change the status to 'Sold' from the dropdown menu."
    }
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Hero Section */}
      <div className="max-w-6xl mx-auto mt-[80px] px-4 py-12">
        <div className="bg-gradient-to-r from-primary via-indigo-500 to-secondary rounded-3xl shadow-2xl p-12 text-white overflow-hidden relative mb-12">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="relative z-10">
            <h1 className="text-5xl font-bold mb-4">Frequently Asked Questions</h1>
            <p className="text-xl text-white/90">Find answers to common questions about Provertos</p>
          </div>
        </div>

        {/* FAQ Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 border border-primary/10 dark:border-primary/20 hover:shadow-xl hover:border-primary/30 transition-all duration-300">
              <div className="flex items-start gap-4 mb-4">
                <div className="flex-shrink-0 bg-gradient-to-br from-primary to-secondary rounded-full p-2 text-white text-lg font-bold">
                  {index + 1}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex-1">
                  {faq.question}
                </h3>
              </div>
              <p className="text-gray-700 dark:text-gray-400 leading-relaxed ml-16">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>

        {/* Additional Help Section */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-8 md:p-12 border border-primary/10 dark:border-primary/20 mb-12">
          <h2 className="text-3xl font-bold text-gradient-primary mb-6">Still have questions?</h2>
          <p className="text-lg text-gray-700 dark:text-gray-300 mb-8">
            If you can&apos;t find the answer you&apos;re looking for, please don&apos;t hesitate to reach out to our support team. We&apos;re here to help!
          </p>
          <a href="mailto:support@provertos.com" className="inline-block bg-gradient-to-r from-primary via-indigo-500 to-secondary text-white px-8 py-3 rounded-2xl font-bold shadow-lg hover:shadow-2xl hover:shadow-primary/50 transition-all duration-300">
            Contact Support
          </a>
        </div>
      </div>
    </main>
  );
}