import { Link } from 'react-router';
import { ArrowRightIcon, CheckCircleIcon, DollarLineIcon } from '../icons';
import PageMeta from '../components/common/PageMeta';
import SimpleDonationButton from '../components/payments/SimpleDonationButton';

export default function Donate() {
  const donationAmounts = [
    { amount: 50, impact: '1 day of clean water for a family' },
    { amount: 100, impact: '2 days of clean water for a family' },
    { amount: 500, impact: '1 week of clean water for a family' },
    { amount: 1000, impact: '2 weeks of clean water for a family' },
    { amount: 2500, impact: '1 month of clean water for a family' },
    { amount: 5000, impact: '2 months of clean water for a family' },
  ];

  return (
    <>
      <PageMeta
        title="Donate | AquaHub - Support Clean Water Projects"
        description="Make a donation to support clean water projects in communities across Kenya. Every contribution helps provide sustainable water solutions."
      />
      
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <DollarLineIcon className="w-10 h-10 text-blue-600" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Support Clean Water Projects
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Your donation helps provide sustainable water solutions to communities in need. 
              Every contribution makes a real difference.
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Donation Amounts */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Choose Your Impact</h2>
              
              <div className="space-y-4">
                {donationAmounts.map((donation) => (
                  <div
                    key={donation.amount}
                    className="border border-gray-200 rounded-xl p-4 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl font-bold text-gray-900">
                        KES {donation.amount.toLocaleString()}
                      </span>
                      <SimpleDonationButton
                        variant="primary"
                        size="sm"
                        className="!px-4 !py-2"
                      >
                        Donate
                      </SimpleDonationButton>
                    </div>
                    <p className="text-gray-600 text-sm">{donation.impact}</p>
                  </div>
                ))}
              </div>

              {/* Custom Amount */}
              <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl border border-blue-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Custom Amount</h3>
                <p className="text-gray-600 mb-4">
                  Want to donate a different amount? Click below to enter your custom donation.
                </p>
                <SimpleDonationButton
                  variant="secondary"
                  size="lg"
                  className="w-full"
                >
                  <DollarLineIcon className="w-5 h-5" />
                  Custom Donation
                </SimpleDonationButton>
              </div>
            </div>

            {/* Impact & Information */}
            <div className="space-y-6">
              {/* Impact Stats */}
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Impact</h2>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">2,847</div>
                    <div className="text-gray-600">People Helped</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600 mb-2">15</div>
                    <div className="text-gray-600">Communities</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">98%</div>
                    <div className="text-gray-600">Success Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600 mb-2">24/7</div>
                    <div className="text-gray-600">Support</div>
                  </div>
                </div>
              </div>

              {/* How It Works */}
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">How M-Pesa Donation Works</h2>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-600 font-bold text-sm">1</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Choose Amount</h3>
                      <p className="text-gray-600 text-sm">Select a donation amount or enter a custom amount</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-600 font-bold text-sm">2</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Enter Phone Number</h3>
                      <p className="text-gray-600 text-sm">Provide your Safaricom M-Pesa number</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-blue-600 font-bold text-sm">3</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Complete Payment</h3>
                      <p className="text-gray-600 text-sm">Check your phone for M-Pesa prompt and enter PIN</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircleIcon className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Make Impact</h3>
                      <p className="text-gray-600 text-sm">Your donation immediately helps provide clean water</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security Notice */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircleIcon className="w-6 h-6 text-green-600" />
                  <h3 className="font-semibold text-green-900">Secure & Trusted</h3>
                </div>
                <p className="text-green-800 text-sm">
                  All donations are processed securely through M-Pesa's encrypted payment system. 
                  Your financial information is protected and never stored on our servers.
                </p>
              </div>
            </div>
          </div>

          {/* Back to Home */}
          <div className="text-center mt-12">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              <ArrowRightIcon className="w-4 h-4 rotate-180" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
