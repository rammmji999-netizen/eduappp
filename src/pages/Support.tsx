import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, MessageCircle, PhoneCall, TicketPlus, 
  ChevronDown, ChevronUp, HelpCircle, ChevronRight,
  Search, CheckCircle2, History, AlertCircle, Send, Upload, X
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { motion, AnimatePresence } from "motion/react";

interface FAQ {
  q: string;
  a: string;
  category: "Payment" | "Videos" | "Account" | "Books";
}

const faqs: FAQ[] = [
  { 
    q: "How do I download offline videos?", 
    a: "Go to any video page and tap the download icon next to the session. Once completed, your offline videos are securely saved and can be found under the 'Downloads' section in your profile tab.",
    category: "Videos"
  },
  { 
    q: "My payment failed but the amount was deducted", 
    a: "Don't worry! This usually happens if there is a network glitch between your bank and our system. Deducted amounts are automatically processed for refunds usually in 3 to 5 working days. If it's been longer, please raise a ticket here with details.", 
    category: "Payment"
  },
  { 
    q: "How to change video resolution quality?", 
    a: "During active playback in our video player, tap on the screen to show player controls. Tap the quality options in the bottom gear/settings menu to select from 144p, 240p, 360p, 480p, 720p, or Auto Mode.", 
    category: "Videos"
  },
  { 
    q: "Can I watch purchased courses on Laptop, Smart TV or PC?", 
    a: "Absolutely. Our learning suite is fully optimized for web browsers. Visit browser platforms on your laptop or smart TV and login with your registered mobile phone and OTP to study comfortably on a larger display.", 
    category: "Account"
  },
  { 
    q: "How many days does it take to deliver purchase bookstore items?", 
    a: "Delivery of physical books and prints in Rajasthan takes approximately 3 to 5 calendar days. For other states, delivery requires 5 to 7 days depending on courier accessibility.", 
    category: "Books"
  },
  { 
    q: "Can I cancel a test attempt once initialized?", 
    a: "No, test instances are structured with standard timer thresholds. Exiting the test window prematurely will count as an automatic paper submission to maintain real-time batch relative ranks.", 
    category: "Account"
  }
];

interface SupportTicket {
  id: string;
  category: string;
  subject: string;
  message: string;
  status: "In Progress" | "Resolved";
  date: string;
  replies: { author: string; message: string; date: string }[];
}

const initialTickets: SupportTicket[] = [
  {
    id: "TCK-2026-9014",
    category: "Payment Issue",
    subject: "Amount deducted but Rajasthani History course is locked",
    message: "I paid utilizing UPI and got my bank notification text, but clicking on the course catalog still prompts me to purchase again.",
    status: "In Progress",
    date: "01 Jun 2026, 11:30 AM",
    replies: [
      {
        author: "Support Agent",
        message: "Hi Dinesh, we have received your ticket and are currently coordinating with our online merchant gateways to verify the payload status of transaction ID #TXN9283122. We will auto-unlock the batch for you shortly.",
        date: "01 Jun 2026, 12:15 PM"
      }
    ]
  },
  {
    id: "TCK-2026-8841",
    category: "PDF & Study Material",
    subject: "Geography notes unit 4 is throwing downloading error",
    message: "When clicking the download icon for Geography unit 4 pdf in Course Content tab, it shows dynamic API retrieval failure.",
    status: "Resolved",
    date: "28 May 2026, 09:00 AM",
    replies: [
      {
        author: "Support Agent",
        message: "Hello Dinesh, we corrected the broken download endpoint routing on our regional content delivery networks. Please clear your app storage or retry the download now. Let us know if you experience further hurdles.",
        date: "28 May 2026, 10:45 AM"
      }
    ]
  }
];

type SupportView = "main" | "faq" | "raise" | "history";

export default function Support() {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState<SupportView>("main");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFaqCategory, setSelectedFaqCategory] = useState<string>("All");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Tickets state
  const [ticketsList, setTicketsList] = useState<any[]>([]);

  const loadTickets = () => {
    fetch("/api/support/tickets")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const parsed = data.map((t: any) => {
            const parts = t.message.split("\n\n[Reply Admin]: ");
            const mainMessage = parts[0];
            const replies = parts.slice(1).map((rep: string) => ({
              author: "Support Agent",
              message: rep,
              date: "Response"
            }));
            return {
              id: t.id,
              category: t.category,
              subject: t.subject,
              message: mainMessage,
              status: t.status === "RESOLVED" ? "Resolved" : "In Progress",
              date: t.created_at ? new Date(t.created_at).toLocaleDateString() : "Just now",
              replies
            };
          });
          setTicketsList(parsed);
        }
      })
      .catch((err) => console.error("Error loaded tickets:", err));
  };

  React.useEffect(() => {
    loadTickets();
  }, [currentView]);

  // Raise Ticket Form State
  const [formCategory, setFormCategory] = useState("Payment Issue");
  const [formSubject, setFormSubject] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Filter FAQs based on category and search
  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = selectedFaqCategory === "All" || faq.category === selectedFaqCategory;
    const matchesKeyword = faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           faq.a.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesKeyword;
  });

  const activeTicketsCount = ticketsList.filter(t => t.status === "In Progress").length;

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSubject.trim() || !formMessage.trim()) return;

    setIsSubmitting(true);

    fetch("/api/support/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category: formCategory,
        subject: formSubject,
        message: formMessage
      })
    })
      .then((res) => res.json())
      .then(() => {
        setIsSubmitting(false);
        setShowSuccessToast(true);

        setFormSubject("");
        setFormMessage("");

        setTimeout(() => {
          setShowSuccessToast(false);
          setCurrentView("history");
        }, 1200);
      })
      .catch((err) => {
        console.error(err);
        setIsSubmitting(false);
      });
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-gray-50 pb-20 font-sans">
      
      {/* Dynamic Content Views */}
      <main className="flex-1 max-w-2xl mx-auto w-full p-4 space-y-4">
        {currentView !== "main" && (
          <button 
            type="button"
            onClick={() => setCurrentView("main")} 
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)] bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-100/70 transition-all font-sans cursor-pointer focus:outline-none"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Support Desk
          </button>
        )}
        
        {/* VIEW 1: MAIN LANDING */}
        {currentView === "main" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Quick Contact Options */}
            <div className="grid grid-cols-2 gap-3" id="contact-methods">
              {/* WhatsApp Button opens WhatsApp */}
              <a 
                href="https://wa.me/919876543210?text=Hi%21%20I%20have%20a%20query%20about%20UT%20app%20batches." 
                target="_blank" 
                rel="noopener noreferrer" 
                className="bg-green-50 border border-green-200 p-4 rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-green-100 transition-colors cursor-pointer text-center"
                id="btn-whatsapp"
              >
                <div className="bg-green-500 text-white p-3 rounded-full shadow-sm">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <div className="text-center">
                  <div className="font-bold text-green-900 text-sm">WhatsApp</div>
                  <div className="text-[10px] text-green-700 font-medium mt-0.5">Instant replies</div>
                </div>
              </a>

              {/* Call Button opens Dialer */}
              <a 
                href="tel:+919876543210" 
                className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex flex-col items-center justify-center gap-2 hover:bg-blue-100 transition-colors cursor-pointer text-center"
                id="btn-call"
              >
                <div className="bg-blue-500 text-white p-3 rounded-full shadow-sm">
                  <PhoneCall className="h-6 w-6" />
                </div>
                <div className="text-center">
                  <div className="font-bold text-blue-900 text-sm">Call Us</div>
                  <div className="text-[10px] text-blue-700 font-medium mt-0.5">9 AM to 6 PM</div>
                </div>
              </a>
            </div>

            {/* Core Functional Modules */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between" id="tickets-header">
                <div className="flex items-center gap-2">
                  <TicketPlus className="h-5 w-5 text-[var(--color-primary)]" />
                  <h2 className="font-bold text-sm text-gray-800">Support Tickets</h2>
                </div>
                {activeTicketsCount > 0 && (
                  <span className="bg-orange-100 text-orange-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {activeTicketsCount} Active {activeTicketsCount === 1 ? 'ticket' : 'tickets'}
                  </span>
                )}
              </div>
              <div className="divide-y divide-gray-100">
                <button 
                  type="button"
                  onClick={() => setCurrentView("raise")}
                  className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors text-left"
                  id="btn-nav-raise"
                >
                  <div>
                    <div className="font-bold text-sm text-gray-900">Raise a New Ticket</div>
                    <div className="text-xs text-gray-500 mt-0.5">Report an app issue, content gap, or billing query</div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </button>
                
                <button 
                  type="button"
                  onClick={() => setCurrentView("history")}
                  className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors text-left"
                  id="btn-nav-history"
                >
                  <div>
                    <div className="font-bold text-sm text-gray-900">Ticket History</div>
                    <div className="text-xs text-gray-500 mt-0.5">Review your questions and support staff resolution history</div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </button>
              </div>
            </div>

            {/* FAQs Quick Entrance */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-[var(--color-primary)]" />
                  <h2 className="font-bold text-sm text-gray-800">Frequently Asked Questions</h2>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-gray-500 mb-3">Find instant answers about course activations, local device downloads, and test configurations.</p>
                <Button 
                  onClick={() => setCurrentView("faq")}
                  className="w-full bg-blue-50 text-[var(--color-primary)] hover:bg-blue-100 border border-blue-200 font-bold text-xs"
                >
                  Browse FAQs <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </div>

          </motion.div>
        )}

        {/* VIEW 2: FAQ BOARD */}
        {currentView === "faq" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {/* Search filter */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-3">
              <h3 className="font-bold text-sm text-gray-900">Search Support Knowledge</h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ask about refunds, video player, quality..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg pl-9 pr-4 py-2 text-sm font-medium focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
                />
              </div>

              {/* Tag Categories */}
              <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pt-1">
                {["All", "Payment", "Videos", "Account", "Books"].map(cat => (
                  <button 
                    key={cat}
                    onClick={() => {
                      setSelectedFaqCategory(cat);
                      setOpenFaq(null);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${
                      selectedFaqCategory === cat 
                        ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]" 
                        : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* FAQs Accordion */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden divide-y divide-gray-100">
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((faq, idx) => (
                  <div key={idx} className="bg-white">
                    <button 
                      type="button"
                      className="w-full p-4 flex items-start justify-between text-left hover:bg-gray-50 transition-colors"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    >
                      <h4 className="font-bold text-sm pr-4 leading-snug text-gray-900">{faq.q}</h4>
                      {openFaq === idx ? (
                        <ChevronUp className="h-5 w-5 text-[var(--color-primary)] shrink-0" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-400 shrink-0" />
                      )}
                    </button>
                    {openFaq === idx && (
                      <div className="p-4 pt-0 text-xs text-gray-600 leading-relaxed bg-blue-50/10">
                        {faq.a}
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-8 text-center">
                  <HelpCircle className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-gray-500">No matching questions found</p>
                  <p className="text-xs text-gray-400 mt-1">Try testing other words or clear the filters</p>
                </div>
              )}
            </div>

            {/* Quick action footer leading to raise ticket */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-center sm:text-left">
              <div>
                <p className="font-bold text-sm text-blue-900">Didn't find your answer?</p>
                <p className="text-xs text-blue-700 font-medium">Explain your issue directly to our dedicated staff agents.</p>
              </div>
              <Button 
                onClick={() => setCurrentView("raise")}
                className="bg-[var(--color-primary)] font-bold text-xs"
              >
                Raise a Ticket <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* VIEW 3: RAISE Support TICKET FORM */}
        {currentView === "raise" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <Card className="shadow-sm border-gray-200">
              <CardHeader className="bg-gray-50 border-b p-4">
                <CardTitle className="text-md font-bold text-gray-900 flex items-center gap-2">
                  <TicketPlus className="h-5 w-5 text-[var(--color-primary)]" />
                  Create Support Ticket
                </CardTitle>
                <CardDescription className="text-xs font-medium">
                  We generally respond and finalize issues with our gateway providers in under 2 hours.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4">
                <form onSubmit={handleTicketSubmit} className="space-y-4">
                  {/* Category select block */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Issue Category</label>
                    <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
                      {["Payment Issue", "Video Player / Classes", "PDF & Study Material", "Other Concerns"].map(c => (
                        <button 
                          key={c}
                          type="button"
                          onClick={() => setFormCategory(c)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border whitespace-nowrap transition-all ${
                            formCategory === c 
                              ? "bg-blue-50 text-[var(--color-primary)] border-[var(--color-primary)]" 
                              : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Subject input */}
                  <div className="space-y-1">
                    <label htmlFor="subject-input" className="text-xs font-bold text-gray-700">Short Summary</label>
                    <input 
                      id="subject-input"
                      type="text"
                      required
                      placeholder="e.g. My study notes have download failure details"
                      value={formSubject}
                      onChange={(e) => setFormSubject(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[var(--color-primary)] outline-none"
                    />
                  </div>

                  {/* Message details text */}
                  <div className="space-y-1">
                    <label htmlFor="message-input" className="text-xs font-bold text-gray-700">Explain the problem in detail</label>
                    <textarea 
                      id="message-input"
                      required
                      rows={4}
                      placeholder="Specify dates, exact course files, transaction IDs, or specific steps of failure..."
                      value={formMessage}
                      onChange={(e) => setFormMessage(e.target.value)}
                      className="w-full bg-white border border-gray-200 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-[var(--color-primary)] outline-none resize-none"
                    />
                  </div>

                  {/* Attachment placeholder */}
                  <div className="border border-dashed border-gray-200 rounded-lg p-4 bg-gray-50/50 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 hover:border-gray-300 transition-colors">
                    <Upload className="h-5 w-5 text-gray-400 mb-1" />
                    <span className="text-xs font-bold text-gray-700">Attach Screenshot or Receipts</span>
                    <span className="text-[10px] text-gray-400 mt-0.5">JPG, PNG or PDF (Max 5MB)</span>
                  </div>

                  {/* Submit buttons */}
                  <div className="flex gap-3 pt-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setCurrentView("main")} 
                      className="flex-1 font-bold h-11"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={isSubmitting || !formSubject.trim() || !formMessage.trim()}
                      className="flex-1 font-bold h-11 bg-[var(--color-primary)]"
                    >
                      {isSubmitting ? "Submitting..." : "Submit Ticket"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Quick information block */}
            <div className="flex gap-2 p-3 bg-orange-50 border border-orange-100 rounded-lg text-orange-850">
              <AlertCircle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
              <div className="text-[11px] font-medium leading-relaxed">
                <strong>Important:</strong> Do not share personal bank passwords, card CVV, or OTP with anyone. Our support executives will never request passwords of any nature.
              </div>
            </div>
          </motion.div>
        )}

        {/* VIEW 4: TICKET HISTORY LOG */}
        {currentView === "history" && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {ticketsList.length === 0 ? (
              <div className="bg-white p-8 text-center rounded-xl border">
                <History className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <h3 className="font-bold text-gray-800 text-sm">No Tickets Found</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">You have not submitted support tickets in this session yet.</p>
                <Button 
                  onClick={() => setCurrentView("raise")}
                  className="mt-4 bg-[var(--color-primary)] font-bold text-xs"
                >
                  Create First Ticket
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <span className="text-xs font-bold text-gray-500">ALL OUTSTANDING TICKETS</span>
                  <button 
                    onClick={() => setCurrentView("raise")}
                    className="text-xs font-bold text-[var(--color-primary)] hover:underline flex items-center gap-1"
                  >
                    + New Ticket
                  </button>
                </div>

                {ticketsList.map((ticket) => (
                  <Card key={ticket.id} className="shadow-sm border-gray-200 overflow-hidden">
                    <CardHeader className="p-4 bg-gray-50 border-b flex flex-row items-center justify-between gap-4 space-y-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-gray-600">{ticket.id}</span>
                          <span className={`px-2 py-0.5 text-[9px] font-black tracking-wider uppercase rounded-full ${
                            ticket.status === "In Progress" 
                              ? "bg-orange-50 text-orange-600 border border-orange-150" 
                              : "bg-green-50 text-green-600 border border-green-150"
                          }`}>
                            {ticket.status}
                          </span>
                        </div>
                        <div className="text-[10px] font-bold text-gray-400 mt-0.5">{ticket.date}</div>
                      </div>
                      <span className="px-2.5 py-1 bg-white text-gray-700 text-[10px] font-bold rounded shadow-xs border border-gray-150 shrink-0">
                        {ticket.category}
                      </span>
                    </CardHeader>
                    
                    <CardContent className="p-4 space-y-3">
                      <div>
                        <h4 className="font-bold text-sm text-gray-900 leading-tight mb-1">{ticket.subject}</h4>
                        <p className="text-xs text-gray-700 leading-relaxed font-medium bg-gray-50/50 p-3 rounded-lg border border-gray-100">{ticket.message}</p>
                      </div>

                      {/* Staff Replies */}
                      {ticket.replies.length > 0 && (
                        <div className="space-y-2.5 border-t pt-3 mt-3">
                          <h5 className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Responses & Progress</h5>
                          {ticket.replies.map((reply, sIdx) => (
                            <div key={sIdx} className="bg-blue-50/50 border border-blue-100 p-3 rounded-xl rounded-tl-none flex gap-2">
                              <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-[9px] shrink-0">
                                SA
                              </div>
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-xs text-gray-950">{reply.author}</span>
                                  <span className="text-[9px] text-gray-400">{reply.date}</span>
                                </div>
                                <p className="text-xs text-gray-750 font-medium leading-relaxed">{reply.message}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </motion.div>
        )}

      </main>

      {/* Instant Notification Banner for Raise Ticket Submission Submit */}
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-4 right-4 z-50 bg-green-600 text-white p-4 rounded-xl shadow-lg border border-green-700 flex items-center gap-3 max-w-sm mx-auto"
          >
            <CheckCircle2 className="h-6 w-6 text-white shrink-0" />
            <div>
              <p className="font-bold text-sm">Ticket Raised successfully!</p>
              <p className="text-[11px] text-green-100 font-semibold">Redirecting to history log details...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
