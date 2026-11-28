import React, { useState } from 'react';
import { useClinicData } from '../../context/ClinicDataContext';
import { ChevronDown, Search } from 'lucide-react';

export const Faq: React.FC = () => {
  const { faqs, language, t } = useClinicData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq_fees');

  const categories = [
    { id: 'all', label: language === 'te' ? 'అన్నీ' : 'All' },
    { id: 'fees', label: language === 'te' ? 'ఫీజు' : 'Fees' },
    { id: 'appointments', label: language === 'te' ? 'అపాయింట్‌మెంట్స్' : 'Scheduling' },
    { id: 'treatments', label: language === 'te' ? 'చికిత్సలు' : 'Treatments' },
    { id: 'hygiene', label: language === 'te' ? 'పరిశుభ్రత' : 'Sterilization' },
    { id: 'emergency', label: language === 'te' ? 'అత్యవసర' : 'Emergency' },
  ];

  const filteredFaqs = faqs.filter(faq => {
    const q = (language === 'te' && faq.questionTe ? faq.questionTe : faq.question).toLowerCase();
    const a = (language === 'te' && faq.answerTe ? faq.answerTe : faq.answer).toLowerCase();
    const matchesSearch = q.includes(searchQuery.toLowerCase()) || a.includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleFaq = (id: string) => {
    setOpenFaqId(prev => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="scroll-mt-24 py-16 sm:py-24 bg-[#F4F8F7] border-b border-[#E2E8F0]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#0F766E]">
            Routine Patient Inquiries
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            {t.faqTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#475569]">
            {t.faqSubtitle}
          </p>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={
                language === 'te'
                  ? 'ఫీజు, రూట్ కెనాల్, సమయాల గురించి వెతకండి...'
                  : 'Search fees, timings, root canal...'
              }
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0F766E] transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white border border-[#E2E8F0]">
            {categories.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCategory(c.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedCategory === c.id
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Single-Container Accordion List */}
        <div className="dental-card divide-y divide-[#E2E8F0]">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map(faq => {
              const isOpen = openFaqId === faq.id;
              const question = language === 'te' && faq.questionTe ? faq.questionTe : faq.question;
              const answer = language === 'te' && faq.answerTe ? faq.answerTe : faq.answer;

              return (
                <div key={faq.id} className="p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full text-left flex items-center justify-between gap-4 font-semibold text-[#0F172A] hover:text-[#0F766E] transition-colors"
                  >
                    <span className="text-sm sm:text-base">{question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#475569] shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#0F766E]' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <p className="mt-3 text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {answer}
                    </p>
                  )}
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-[#475569] text-xs sm:text-sm">
              No matching answers found for "{searchQuery}".
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
