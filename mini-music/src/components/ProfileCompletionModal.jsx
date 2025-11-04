import { X, Award, ArrowRight, SkipForward } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProfileCompletionModal = ({ isOpen, onClose, profileCompletion = 18 }) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleCompleteProfile = () => {
    // Navigate to profile FIRST, then close
    navigate('/profile');
    // Close after a small delay to ensure navigation happens
    setTimeout(() => {
      onClose('complete');
    }, 100);
  };

  const handleSkip = () => {
    onClose('skip');
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] rounded-2xl max-w-md w-full border border-zinc-700 shadow-2xl animate-slideUp">

        {/* Header */}
        <div className="p-6 border-b border-zinc-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Welcome to saṅgeet!</h2>
                <p className="text-sm text-gray-400">Complete your profile to get started</p>
              </div>
            </div>
            <button
              onClick={handleSkip}
              className="text-gray-400 hover:text-white transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Profile Completion Progress */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Profile Completion</span>
              <span className="text-2xl font-black text-yellow-500">{profileCompletion}%</span>
            </div>
            <div className="w-full bg-zinc-800 rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 transition-all duration-500 rounded-full"
                style={{ width: `${profileCompletion}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-2">Complete your profile to unlock all features</p>
          </div>

          {/* Benefits */}
          <div className="space-y-3 mb-6">
            <h3 className="text-sm font-semibold text-white mb-3">Why complete your profile?</h3>

            <div className="flex items-start gap-3 text-sm">
              <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
              </div>
              <div>
                <p className="text-white font-medium">Personalized Recommendations</p>
                <p className="text-gray-400 text-xs">Get music suggestions based on your preferences</p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              </div>
              <div>
                <p className="text-white font-medium">Connect with Others</p>
                <p className="text-gray-400 text-xs">Share your music taste with the community</p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm">
              <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
              </div>
              <div>
                <p className="text-white font-medium">Unlock Features</p>
                <p className="text-gray-400 text-xs">Access exclusive features and content</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleCompleteProfile}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-black font-bold py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-green-500/25"
            >
              Complete Profile Now
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={handleSkip}
              className="w-full bg-zinc-800 hover:bg-zinc-700 text-gray-300 font-semibold py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
            >
              <SkipForward className="w-4 h-4" />
              Skip for Now
            </button>
          </div>

          <p className="text-xs text-center text-gray-500 mt-4">
            You can complete your profile anytime from settings
          </p>
        </div>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ProfileCompletionModal;
