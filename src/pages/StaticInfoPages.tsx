import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FAQ_ITEMS, ORIGINAL_CHOCOLATE_JAR_PATH } from '../data/seedData';
import { ProductMedia } from '../components/common/ProductMedia';

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();
  return (
    <div className="bg-[#F5F4F0] py-14 sm:py-20">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] tracking-[0.16em] uppercase text-[#326D63] font-medium">
              About GNIZZY
            </p>
            <h1 className="font-serif text-[40px] sm:text-[52px] leading-[1.06] font-medium text-[#172824]">
              Good nutrition, kept simple.
            </h1>
            <p className="text-[15px] sm:text-base text-[#4F504B] leading-relaxed">
              GNIZZY focuses on one essential promise: dependable plant protein for everyday life.
              Rather than cluttering our catalogue with unrelated supplements, we dedicate our
              range to Chocolate and Vanilla Premium Plant Protein in practical 450 g and 1 kg
              jars, plus our Dual Combo pairings.
            </p>
            <p className="text-[15px] sm:text-base text-[#4F504B] leading-relaxed">
              Packaging claims shown across this storefront reflect only what is printed on the
              supplied GNIZZY Chocolate jar: 100% Plant-Based, High Protein, No Added Sugar, and
              Easy to Digest.
            </p>
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="h-12 px-8 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium"
            >
              Explore the Collection
            </button>
          </div>
          <div className="lg:col-span-6 aspect-[4/3.6] rounded-xl overflow-hidden border border-[#DEDEDA]">
            <ProductMedia
              flavour="chocolate"
              weight="450 g"
              image={ORIGINAL_CHOCOLATE_JAR_PATH}
              alt="GNIZZY original Chocolate Premium Plant Protein jar"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-[#DEDEDA] pt-12">
          {[
            {
              title: 'Focused Catalogue',
              body: 'Only Chocolate, Vanilla, and Chocolate + Vanilla Dual Combo — zero filler SKUs.',
            },
            {
              title: 'Transparent Labeling',
              body: 'Exact nutrition tables and test certificates are intentionally kept pending until client documents are supplied.',
            },
            {
              title: 'Thoughtful Rewards',
              body: 'Complimentary gym upper wear with every eligible Dual Combo, plus our configurable 10th Customer Reward campaign.',
            },
          ].map((c) => (
            <div key={c.title} className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6">
              <ShieldCheck className="w-5 h-5 text-[#326D63] mb-3" strokeWidth={1.6} />
              <h2 className="font-serif text-2xl text-[#172824]">{c.title}</h2>
              <p className="mt-2 text-sm text-[#5B5C57] leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const SupportPage: React.FC = () => {
  const { submitSupportInquiry, state } = useStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSupportInquiry({ name, email, subject, message });
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setSubmitted(true);
  };

  return (
    <div className="bg-[#F5F4F0] py-14 sm:py-20">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="max-w-xl">
          <p className="text-[11px] tracking-[0.16em] uppercase text-[#326D63] font-medium">
            Support &amp; Contact
          </p>
          <h1 className="mt-2 font-serif text-[40px] sm:text-[48px] leading-tight font-medium text-[#172824]">
            How can we help?
          </h1>
          <p className="mt-2 text-sm sm:text-[15px] text-[#5B5C57]">
            Browse common questions about orders, combos, and rewards, or log a demonstration
            support message below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 divide-y divide-[#DEDEDA] border-y border-[#DEDEDA]">
            {FAQ_ITEMS.map((item, i) => {
              const open = openFaq === i;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-medium text-[#172824] text-sm sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                      strokeWidth={1.6}
                    />
                  </button>
                  {open && (
                    <p className="pb-5 text-sm text-[#5B5C57] leading-relaxed">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-3xl text-[#172824]">Contact Us</h2>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
              />
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject"
                className="w-full h-11 px-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
              />
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we assist you?"
                className="w-full p-4 rounded-lg border border-[#DEDEDA] bg-[#F5F4F0] text-sm"
              />
              <button
                type="submit"
                className="w-full h-11 rounded-full bg-[#20372F] text-[#FAFAFA] text-sm font-medium"
              >
                Send Message
              </button>
              {submitted && (
                <p className="text-xs text-[#326D63]">
                  Message recorded locally inside the demo store.
                </p>
              )}
            </form>

            <div className="pt-4 border-t border-[#DEDEDA] space-y-2 text-xs text-[#6E6D67]">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5" strokeWidth={1.6} /> support@gnizzy-demo.in (Demo)
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5" strokeWidth={1.6} /> India · Standard dispatch
              </p>
              <p className="pt-1 leading-relaxed">{state.settings.storeNotice}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ kind: 'privacy' | 'terms' | 'shipping' }> = ({ kind }) => {
  const { state } = useStore();
  const content =
    kind === 'privacy'
      ? {
          eyebrow: 'Legal',
          title: 'Privacy Policy',
          sections: [
            {
              h: 'Demonstration Storage Notice',
              p: 'This interactive prototype stores products, cart items, customer profiles, orders, and newsletter sign-ups exclusively in your browser localStorage. No personal data is transmitted to a live payment gateway or production server.',
            },
            {
              h: 'Information Collected in Production',
              p: 'When launched on a live backend, GNIZZY will publish the finalized legal privacy notice covering order fulfilment, delivery updates, account access, and data deletion rights.',
            },
          ],
        }
      : kind === 'terms'
      ? {
          eyebrow: 'Legal',
          title: 'Terms & Conditions',
          sections: [
            {
              h: 'Demo Pricing & Orders',
              p: 'All prices displayed in this walkthrough are editable demonstration prices pending final client confirmation. Simulated transactions do not charge cards or dispatch physical goods.',
            },
            {
              h: 'Dual Combo & 10th Customer Reward Terms',
              p: state.settings.tenthCustomerTerms,
            },
          ],
        }
      : {
          eyebrow: 'Fulfilment',
          title: 'Shipping & Returns',
          sections: [
            {
              h: 'Shipping Rates',
              p: `Orders at or above ₹${state.settings.freeShippingThreshold.toLocaleString(
                'en-IN'
              )} receive free shipping. Smaller orders carry a flat standard shipping fee of ₹${
                state.settings.standardShippingFee
              }.`,
            },
            {
              h: 'Cancellations & Refunds',
              p: 'In this demo storefront, cancellations and refunds can be simulated directly from the Admin Portal Orders view. Associated product stock and allocated apparel rewards are restored cleanly without double-counting.',
            },
          ],
        };

  return (
    <div className="bg-[#F5F4F0] py-14 sm:py-20 min-h-[68vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <p className="text-[11px] tracking-[0.16em] uppercase text-[#326D63] font-medium">
            {content.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-[40px] sm:text-[48px] leading-tight font-medium text-[#172824]">
            {content.title}
          </h1>
        </div>
        <div className="space-y-6">
          {content.sections.map((s) => (
            <section
              key={s.h}
              className="bg-[#FAFAFA] border border-[#DEDEDA] rounded-xl p-6 space-y-2"
            >
              <h2 className="font-serif text-2xl font-medium text-[#172824]">{s.h}</h2>
              <p className="text-sm sm:text-[15px] text-[#4F504B] leading-relaxed">{s.p}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
