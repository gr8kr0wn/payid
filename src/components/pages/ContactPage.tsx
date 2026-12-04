import React, { useState, useEffect } from 'react';
import { Mail, MessageSquare, Clock, Send, CheckCircle2, ShieldCheck, Headphones } from 'lucide-react';
import { AuthUser } from '../AuthModal';
import { SupportTicket } from '../../types';
import { storeService } from '../../services/storeService';

interface ContactPageProps {
  user: AuthUser | null;
}

export const ContactPage: React.FC<ContactPageProps> = ({ user }) => {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [orderId, setOrderId] = useState('');
  const [topic, setTopic] = useState('Code Redemption Help');
  const [message, setMessage] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<SupportTicket | null>(null);
  const [myTickets, setMyTickets] = useState<SupportTicket[]>([]);

  useEffect(() => {
    const load = () => {
      if (user?.email) {
        setMyTickets(storeService.getTicketsByEmail(user.email));
      }
    };
    load();
    const unsub = storeService.subscribe(load);
    return () => unsub();
  }, [user?.email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;
    const ticket = await storeService.createSupportTicket({
      userEmail: email.trim(),
      userName: name.trim() || 'Player',
      orderId: orderId.trim() || undefined,
      topic,
      message: message.trim()
    });
    setSubmittedTicket(ticket);
    setMyTickets(storeService.getTicketsByEmail(email.trim()));
  };

  return (
    <div className="bg-[#070510] min-h-[75vh] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold">
            <Headphones className="w-3.5 h-3.5" />
            <span>24/7 Live Player Support</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white font-heading italic">
            Need Help? <span className="text-purple-400">Contact Us</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Open a live support ticket and chat directly with our customer care team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-[#0e0a1e] border border-purple-500/25 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">Average Response Time</h2>
                <p className="text-xs text-slate-400 mt-1">Under 15 minutes, 24/7.</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#0e0a1e] border border-purple-500/25 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">Official Delivery &amp; Support Email</h2>
                <p className="text-xs text-slate-400 mt-1">delivery@v-buy.gg</p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#0e0a1e] border border-purple-500/25 flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">100% Code Guarantee</h2>
                <p className="text-xs text-slate-400 mt-1">Every code is verified before email dispatch.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-[#0e0a1e] border border-purple-500/30 p-6 sm:p-8 shadow-2xl">
            {submittedTicket ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="text-xl font-black text-white">Support Ticket Created!</h3>
                <p className="text-xs text-slate-300 max-w-md mx-auto">
                  Ticket <strong className="text-purple-300 font-mono">{submittedTicket.id}</strong> is now in our live Customer Care queue. Our team will reply to <strong className="text-white">{email}</strong> shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedTicket(null);
                    setMessage('');
                  }}
                  className="px-5 py-2.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold"
                >
                  Open Another Ticket
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-black text-white font-heading flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-purple-400" />
                  <span>Open a Support Ticket</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Gamer Name"
                      className="w-full bg-[#15102b] border border-purple-500/25 focus:border-purple-400 text-white text-xs sm:text-sm rounded-xl px-3.5 py-2.5 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-[#15102b] border border-purple-500/25 focus:border-purple-400 text-white text-xs sm:text-sm rounded-xl px-3.5 py-2.5 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Topic</label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full bg-[#15102b] border border-purple-500/25 focus:border-purple-400 text-white text-xs sm:text-sm rounded-xl px-3.5 py-2.5 outline-none"
                    >
                      <option value="Code Redemption Help">Code Redemption Help</option>
                      <option value="Order Not Received">Order Not Received</option>
                      <option value="Region Compatibility Question">Region Compatibility Question</option>
                      <option value="Promo & Bulk Discounts">Promo &amp; Bulk Discounts</option>
                      <option value="Other Inquiry">Other Inquiry</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Order ID (Optional)</label>
                    <input
                      type="text"
                      value={orderId}
                      onChange={(e) => setOrderId(e.target.value)}
                      placeholder="e.g. ORD-8942-US"
                      className="w-full bg-[#15102b] border border-purple-500/25 focus:border-purple-400 text-white text-xs sm:text-sm rounded-xl px-3.5 py-2.5 outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe how we can help..."
                    className="w-full bg-[#15102b] border border-purple-500/25 focus:border-purple-400 text-white text-xs sm:text-sm rounded-xl p-3.5 outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition-all active:scale-95"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Support Ticket</span>
                </button>
              </form>
            )}
          </div>

        </div>

        {/* User's Active Tickets & Admin Replies */}
        {myTickets.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-black text-white font-heading">Your Support Conversations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myTickets.map((t) => (
                <div key={t.id} className="p-5 rounded-2xl bg-[#0e0a1e] border border-purple-500/25 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-purple-300">{t.id}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-500/20 text-purple-200">
                      {t.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-white">{t.topic}</p>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {t.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-2.5 rounded-xl text-xs ${
                          m.senderRole === 'admin'
                            ? 'bg-purple-600/20 border border-purple-500/30 text-purple-100'
                            : 'bg-[#15102b] text-slate-300'
                        }`}
                      >
                        <strong className="block text-[10px] text-slate-400 mb-0.5">
                          {m.senderRole === 'admin' ? '🛡️ V-Buy Support' : m.senderName}
                        </strong>
                        {m.message}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
