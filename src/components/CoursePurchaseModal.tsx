'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  X,
  Gift,
  CheckCircle2,
  Lock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Tag,
  Loader2,
  AlertCircle,
  Award,
  Wallet
} from 'lucide-react';

interface CoursePurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseSlug: string;
  courseTitle: string;
}

interface StoredUser {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
}

interface SuccessOrderData {
  success: boolean;
  isNewAccount?: boolean;
  user?: {
    name?: string;
    email?: string;
  };
  pricing: {
    originalPrice: number;
    discountAmount: number;
    rewardUsed?: number;
    finalAmount: number;
  };
}

function getStoredUser(): StoredUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem('hestiya_user');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function getStoredAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem('hestiya_token');
  } catch {
    return null;
  }
}

/**
 * Inner modal content that mounts only when isOpen is true.
 * All initial state (including user from localStorage) is initialized
 * lazily without triggering cascading renders in useEffect.
 */
function CoursePurchaseModalContent({
  onClose,
  courseSlug,
  courseTitle,
}: Omit<CoursePurchaseModalProps, 'isOpen'>) {
  const router = useRouter();

  // Lazy state initializers: No synchronous setState in useEffect!
  const [user, setUser] = useState<StoredUser | null>(getStoredUser);
  const [guestName, setGuestName] = useState(() => user?.name || '');
  const [guestEmail, setGuestEmail] = useState(() => user?.email || '');
  const [guestPhone, setGuestPhone] = useState(() => user?.phone || '');

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [referralInput, setReferralInput] = useState('');
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [referrerName, setReferrerName] = useState<string | null>(null);
  const [, setDiscountPercent] = useState(0);
  const [originalPrice, setOriginalPrice] = useState(4999);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [finalAmount, setFinalAmount] = useState(4999);
  const [rewardBalance, setRewardBalance] = useState(0);
  const [useRewardBalance, setUseRewardBalance] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referralError, setReferralError] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [successOrder, setSuccessOrder] = useState<SuccessOrderData | null>(null);

  const fetchPricing = useCallback(async (codeToTest?: string) => {
    setLoading(true);
    setError(null);
    try {
      const q = new URLSearchParams();
      q.set('courseSlug', courseSlug);
      if (codeToTest) q.set('referralCode', codeToTest);

      const storedToken = getStoredAuthToken();
      const res = await fetch(`/api/course/checkout?${q.toString()}`, {
        headers: storedToken ? { Authorization: `Bearer ${storedToken}` } : undefined,
      });
      const data = await res.json();

      if (data.success && data.pricing) {
        setOriginalPrice(data.pricing.originalPrice);
        setDiscountPercent(data.pricing.discountPercent);
        setDiscountAmount(data.pricing.discountAmount);
        setFinalAmount(data.pricing.finalAmount);
        setRewardBalance(data.userWallet?.rewardBalance || 0);

        if (data.referral?.applied) {
          setAppliedCode(data.referral.code || codeToTest || null);
          setReferrerName(data.referral.referrerName || null);
          setReferralError(null);
        } else {
          setAppliedCode(null);
          setReferrerName(null);
          if (codeToTest) {
            setReferralError(
              data.referral?.error || 'Invalid referral code. Please check and try again.'
            );
          } else {
            setReferralError(null);
          }
        }
      }
    } catch (err) {
      console.error('Pricing preview error:', err);
    } finally {
      setLoading(false);
    }
  }, [courseSlug]);

  // Asynchronous effect to fetch live pricing on mount - No synchronous setState in effect body!
  useEffect(() => {
    fetchPricing();
  }, [fetchPricing]);

  const handleApplyReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = referralInput.trim().toUpperCase();
    if (!cleaned) return;
    setReferralError(null);
    await fetchPricing(cleaned);
  };

  const handleClearReferral = async () => {
    setReferralInput('');
    setReferralError(null);
    setAppliedCode(null);
    setReferrerName(null);
    await fetchPricing();
  };

  const handlePurchase = async () => {
    setError(null);
    setNeedsLogin(false);
    setSubmitting(true);

    try {
      const storedToken = getStoredAuthToken();
      const submittedCode = referralInput.trim()
        ? referralInput.trim().toUpperCase()
        : appliedCode || undefined;

      const res = await fetch('/api/course/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(storedToken ? { Authorization: `Bearer ${storedToken}` } : {}),
        },
        body: JSON.stringify({
          courseSlug,
          referralCode: submittedCode,
          useRewardBalance,
          fullName: guestName || user?.name || undefined,
          email: guestEmail || user?.email || undefined,
          phone: guestPhone || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.code === 'INVALID_REFERRAL' || data.code === 'SELF_REFERRAL') {
          setAppliedCode(null);
          setReferrerName(null);
          setReferralError(data.error || 'Invalid referral code.');
        }
        if (res.status === 401 && typeof window !== 'undefined') {
          localStorage.removeItem('hestiya_user');
          localStorage.removeItem('hestiya_token');
          setUser(null);
        }
        if (res.status === 401 || res.status === 409 || data.code === 'ACCOUNT_EXISTS') {
          setNeedsLogin(true);
        }
        throw new Error(data.error || 'Failed to complete course enrollment.');
      }

      if (typeof window !== 'undefined') {
        if (data.user) {
          localStorage.setItem('hestiya_user', JSON.stringify(data.user));
          setUser(data.user);
        }
        if (data.token) {
          localStorage.setItem('hestiya_token', data.token);
        }
      }

      setSuccessOrder(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 text-stone-900 relative my-auto max-h-[95vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          aria-label="Close Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {successOrder ? (
          /* ==================================================================== */
          /* SUCCESS CONFIRMATION VIEW                                            */
          /* ==================================================================== */
          <div className="text-center py-4 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-emerald-700 block">
                Enrollment & Certification Unlocked
              </span>
              <h3 className="text-2xl font-extrabold text-stone-950 mt-1 font-serif">
                You&apos;re Officially Enrolled!
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-sm mx-auto">
                {courseTitle}
              </p>
            </div>

            {/* Price breakdown pill */}
            <div className="bg-emerald-50/80 rounded-2xl border border-emerald-200 p-4 text-xs text-left space-y-2">
              <div className="flex justify-between text-stone-600">
                <span>Standard Course Fee:</span>
                <span className="font-mono">₹{successOrder.pricing.originalPrice}</span>
              </div>
              {successOrder.pricing.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> 10% Referral Discount:
                  </span>
                  <span className="font-mono">-₹{successOrder.pricing.discountAmount}</span>
                </div>
              )}
              {(successOrder.pricing.rewardUsed ?? 0) > 0 && (
                <div className="flex justify-between text-amber-700 font-bold">
                  <span>Wallet Reward Applied:</span>
                  <span className="font-mono">-₹{successOrder.pricing.rewardUsed}</span>
                </div>
              )}
              <div className="border-t border-emerald-200 pt-2 flex justify-between text-sm font-black text-stone-900">
                <span>Total Paid:</span>
                <span className="font-mono text-emerald-800">₹{successOrder.pricing.finalAmount}</span>
              </div>
            </div>

            {successOrder.isNewAccount && successOrder.user?.email && (
              <p className="text-[11px] text-stone-500">
                Signed in automatically as <strong className="text-stone-700">{successOrder.user.email}</strong>. You can set a custom login password anytime via{' '}
                <Link href="/forgot-password" onClick={onClose} className="text-emerald-700 font-semibold hover:underline">
                  Forgot Password
                </Link>.
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => {
                  onClose();
                  router.push(`/courses/${courseSlug}/lesson/1`);
                }}
                className="flex-1 py-3.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Start Lesson 1 Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  onClose();
                  router.push('/dashboard');
                }}
                className="py-3.5 px-5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        ) : (
          /* ==================================================================== */
          /* CHECKOUT FORM VIEW                                                   */
          /* ==================================================================== */
          <div className="space-y-6">
            
            {/* Modal Title */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-bold uppercase tracking-wider mb-2">
                <Award className="w-3.5 h-3.5 text-emerald-700" /> Executive Certification Track
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight font-serif">
                {courseTitle}
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Forensic sustainability audit track with verifiable cryptographic certificate.
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span>{error}</span>
                  {needsLogin && (
                    <div>
                      <Link
                        href="/login"
                        onClick={onClose}
                        className="inline-flex items-center gap-1 font-bold text-emerald-800 underline hover:text-emerald-950"
                      >
                        Sign in to your account <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Guest / User Info (if not logged in) */}
            {!user && (
              <div className="space-y-3 p-4 bg-stone-50 rounded-2xl border border-stone-200">
                <p className="text-xs font-bold text-stone-700">Student Details</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Full Name (for certificate)"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="Work Email"
                    className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                  />
                </div>
              </div>
            )}

            {/* Referral Code Application Box */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-700 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-emerald-700" /> Have a Friend&apos;s Referral Code?
                </span>
                {discountAmount > 0 && (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    10% Discount Active
                  </span>
                )}
              </label>

              <form onSubmit={handleApplyReferral} className="flex gap-2">
                <input
                  type="text"
                  value={referralInput}
                  onChange={(e) => {
                    setReferralInput(e.target.value.toUpperCase());
                    if (referralError) setReferralError(null);
                    if (error) setError(null);
                  }}
                  placeholder={appliedCode ? `Applied: ${appliedCode}` : 'e.g. HEST-7K2M9P'}
                  disabled={loading}
                  className={`flex-1 px-3.5 py-2.5 border rounded-xl text-xs sm:text-sm font-mono uppercase tracking-wider text-stone-900 bg-white placeholder-stone-400 focus:outline-none focus:ring-2 ${
                    referralError
                      ? 'border-red-300 focus:ring-red-500/30 focus:border-red-500'
                      : 'border-stone-300 focus:ring-emerald-600/30 focus:border-emerald-600'
                  }`}
                />
                <button
                  type="submit"
                  disabled={loading || !referralInput.trim()}
                  className="px-4 py-2.5 bg-stone-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                </button>
              </form>

              {referralError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-700 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {referralError}
                  </span>
                  <button
                    type="button"
                    onClick={handleClearReferral}
                    className="text-[11px] font-bold underline hover:text-red-900 shrink-0 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}

              {discountAmount > 0 && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-900 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    10% Referral Discount applied!
                  </span>
                  {referrerName && (
                    <span className="text-emerald-700 font-medium">
                      Invited by {referrerName}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Referrer Reward Callout */}
            {discountAmount > 0 && (
              <div className="p-3 bg-gradient-to-r from-amber-50 to-orange-50/50 border border-amber-200/80 rounded-xl text-[11px] text-amber-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Mutual Reward:</strong> You save 10% on this course, and your referrer receives <strong>₹500 Reward Credit</strong> for inviting you!
                </span>
              </div>
            )}

            {/* Use Wallet Balance Checkbox (If user has referral earnings) */}
            {rewardBalance > 0 && (
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer font-medium text-emerald-950">
                  <input
                    type="checkbox"
                    checked={useRewardBalance}
                    onChange={(e) => setUseRewardBalance(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-700 focus:ring-emerald-600 cursor-pointer"
                  />
                  <span>
                    Use your Referral Reward Wallet (<strong className="font-bold text-emerald-800">₹{rewardBalance} available</strong>)
                  </span>
                </label>
                <Wallet className="w-4 h-4 text-emerald-700" />
              </div>
            )}

            {/* Pricing Summary Table */}
            <div className="bg-stone-50 rounded-2xl border border-stone-200 p-4 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Course Program Fee:</span>
                <span className="font-mono">₹{originalPrice}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Referral Discount (10% OFF):
                  </span>
                  <span className="font-mono">-₹{discountAmount}</span>
                </div>
              )}

              {useRewardBalance && rewardBalance > 0 && (
                <div className="flex justify-between text-amber-700 font-bold">
                  <span>Wallet Reward Credits:</span>
                  <span className="font-mono">-₹{Math.min(rewardBalance, originalPrice - discountAmount)}</span>
                </div>
              )}

              <div className="border-t border-stone-200 pt-2.5 flex justify-between items-center text-sm">
                <span className="font-extrabold text-stone-900">Total Payable:</span>
                <div className="text-right">
                  <span className="text-xl font-black font-mono text-emerald-800">
                    ₹{useRewardBalance 
                      ? Math.max(0, finalAmount - Math.min(rewardBalance, finalAmount)) 
                      : finalAmount}
                  </span>
                  {discountAmount > 0 && (
                    <span className="block text-[10px] text-emerald-700 font-bold">
                      Saved ₹{discountAmount} with referral!
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="button"
              onClick={handlePurchase}
              disabled={submitting || (!user && (!guestName || !guestEmail))}
              className="w-full py-4 px-6 bg-emerald-700 hover:bg-emerald-800 text-white rounded-2xl font-bold text-sm shadow-lg shadow-emerald-900/15 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Enrollment...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Confirm Enrollment & Access Course</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-[11px] text-stone-400 text-center flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              Includes all 7 modules, forensic case studies, final assessment & verified certificate.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Public Root Component:
 * Unmounts completely when closed. When opened, mounts fresh inner content
 * with cleanly initialized state and zero cascading renders.
 */
export default function CoursePurchaseModal(props: CoursePurchaseModalProps) {
  if (!props.isOpen) return null;
  return <CoursePurchaseModalContent {...props} />;
}
