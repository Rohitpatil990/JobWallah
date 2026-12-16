import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaCheck, FaCrown } from 'react-icons/fa'
import { usePaymentStore } from '../store/payment.store.js'
import { useAuthStore } from '../store/auth.store.js'
import { useToastStore } from '../store/toast.store.js'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'

const Premium = () => {
  const [isProcessing, setIsProcessing] = useState(false)
  const { createOrder, verifyPayment, isLoading } = usePaymentStore()
  const { user, checkAuth } = useAuthStore()
  const { showToast } = useToastStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (user?.isPremium) navigate('/profile', { replace: true })
  }, [user, navigate])

  const loadRazorpayScript = () => new Promise((resolve) => {
    const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')
    if (existingScript) {
      resolve(true)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

  const handlePayment = async () => {
    if (!import.meta.env.VITE_RAZORPAY_KEY_ID) {
      showToast('Razorpay key not configured. Add VITE_RAZORPAY_KEY_ID to your local environment.', 'error')
      return
    }

    setIsProcessing(true)
    try {
      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) {
        showToast('Could not load the payment gateway. Please try again.', 'error')
        return
      }

      const order = await createOrder()
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'JobWallah Premium',
        description: 'Lifetime Premium Access',
        order_id: order.id,
        handler: async (response) => {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            })
            showToast('Payment successful. Premium is now active.', 'success')
            await checkAuth()
            navigate('/profile')
          } catch {
            showToast('Payment verification failed. Contact support if you were charged.', 'error')
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email
        },
        theme: { color: '#267c5c' }
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error) {
      showToast(error.message || 'Payment could not be started. Please try again.', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <main className="workspace-page premium-page">
      <PageHeader
        eyebrow="Plans"
        title="Choose the plan that fits your search."
        description="Premium changes your job-search limit. Your existing resume and application tools remain available on the free plan."
      />

      <section className="plan-grid" aria-label="Available plans">
        <article className="plan-card surface-card">
          <div className="plan-card__heading">
            <span className="plan-card__icon"><FaCheck aria-hidden="true" /></span>
            <div>
              <p className="page-eyebrow">Current option</p>
              <h2>Free</h2>
            </div>
          </div>
          <p className="plan-card__price">₹0 <span>always</span></p>
          <p className="plan-card__description">Core tools to prepare and organize your job search.</p>
          <ul className="plan-card__features">
            <li><FaCheck aria-hidden="true" /> Resume builder and PDF export</li>
            <li><FaCheck aria-hidden="true" /> Application tracking and reminders</li>
            <li><FaCheck aria-hidden="true" /> 3 job searches per day</li>
          </ul>
          <div className="plan-card__current">Available now</div>
        </article>

        <article className="plan-card plan-card--premium surface-card">
          <div className="plan-card__heading">
            <span className="plan-card__icon"><FaCrown aria-hidden="true" /></span>
            <div>
              <p className="page-eyebrow">For an active search</p>
              <h2>Premium</h2>
            </div>
          </div>
          <p className="plan-card__price">₹129 <span>one-time payment</span></p>
          <p className="plan-card__description">Continue searching without the daily job-search limit.</p>
          <ul className="plan-card__features">
            <li><FaCheck aria-hidden="true" /> Everything in Free</li>
            <li><FaCheck aria-hidden="true" /> Unlimited job searches</li>
          </ul>
          <Button
            className="plan-card__button"
            onClick={handlePayment}
            disabled={isLoading || isProcessing}
          >
            {isLoading || isProcessing ? 'Preparing checkout…' : 'Upgrade to Premium'}
          </Button>
        </article>
      </section>
    </main>
  )
}

export default Premium
