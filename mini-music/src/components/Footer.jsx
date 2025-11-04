import { FaFacebook, FaYoutube, FaInstagram, FaTwitter, FaSpotify, FaGithub } from 'react-icons/fa';
import { Music2, Heart, Headphones, Disc3, Radio } from 'lucide-react';

const Footer = ({ collapsed }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-black via-[#0a0a0a] to-[#121212] border-t border-[#282828] text-white mt-auto">
      {/* Top Section with Gradient Accent */}
      <div className="h-1 bg-gradient-to-r from-green-500 via-blue-500 to-purple-500"></div>

      <div className="px-8 py-10">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">

          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Music2 className="w-8 h-8 text-green-500" />
              <h3 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                saṅgeet
              </h3>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Your ultimate music companion. Discover, stream, and share millions of songs from around the world.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <Headphones className="w-5 h-5 text-green-500" />
              <span className="text-xs text-gray-500">Powered by Spotify</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold mb-4 text-gray-200 flex items-center gap-2">
              <Disc3 className="w-4 h-4 text-green-500" />
              Company
            </h4>
            <ul className="space-y-3">
              <li>
                <a href="#" className="text-sm text-gray-400 hover:text-green-400 transition-colors duration-200 hover:translate-x-1 inline-block">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-400 hover:text-green-400 transition-colors duration-200 hover:translate-x-1 inline-block">
                  Careers
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-400 hover:text-green-400 transition-colors duration-200 hover:translate-x-1 inline-block">
                  For Artists
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-400 hover:text-green-400 transition-colors duration-200 hover:translate-x-1 inline-block">
                  Blog
                </a>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h4 className="text-sm font-semibold mb-4 text-gray-200 flex items-center gap-2">
              <Heart className="w-4 h-4 text-green-500" />
              Support
            </h4>
            <ul className="space-y-3">
              <li>
                <a href="#" className="text-sm text-gray-400 hover:text-green-400 transition-colors duration-200 hover:translate-x-1 inline-block">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-400 hover:text-green-400 transition-colors duration-200 hover:translate-x-1 inline-block">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-400 hover:text-green-400 transition-colors duration-200 hover:translate-x-1 inline-block">
                  Web Player
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-400 hover:text-green-400 transition-colors duration-200 hover:translate-x-1 inline-block">
                  Mobile App
                </a>
              </li>
            </ul>
          </div>

          {/* Social & Newsletter */}
          <div>
            <h4 className="text-sm font-semibold mb-4 text-gray-200 flex items-center gap-2">
              <Radio className="w-4 h-4 text-green-500" />
              Connect With Us
            </h4>
            <div className="flex flex-wrap gap-3 mb-6">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-[#1a1a1a] hover:bg-green-500 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-green-500/50"
                aria-label="Facebook"
              >
                <FaFacebook size={18} />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-[#1a1a1a] hover:bg-red-500 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-red-500/50"
                aria-label="YouTube"
              >
                <FaYoutube size={18} />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-[#1a1a1a] hover:bg-pink-500 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-pink-500/50"
                aria-label="Instagram"
              >
                <FaInstagram size={18} />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-[#1a1a1a] hover:bg-blue-400 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-blue-400/50"
                aria-label="Twitter"
              >
                <FaTwitter size={18} />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-[#1a1a1a] hover:bg-green-500 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-green-500/50"
                aria-label="Spotify"
              >
                <FaSpotify size={18} />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-[#1a1a1a] hover:bg-purple-500 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-purple-500/50"
                aria-label="GitHub"
              >
                <FaGithub size={18} />
              </a>
            </div>
            <div className="space-y-2">
              <p className="text-xs text-gray-400">Stay updated with new releases</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-3 py-2 text-xs bg-[#1a1a1a] border border-[#282828] rounded-md focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all"
                />
                <button className="px-4 py-2 text-xs font-semibold bg-green-500 hover:bg-green-600 rounded-md transition-colors duration-200">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-[#282828] to-transparent mb-6"></div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Music2 className="w-4 h-4" />
            <span>© {currentYear} saṅgeet. All rights reserved.</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-gray-400">
            <a href="#" className="hover:text-green-400 transition-colors duration-200">
              Legal
            </a>
            <a href="#" className="hover:text-green-400 transition-colors duration-200">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-green-400 transition-colors duration-200">
              Cookie Policy
            </a>
            <a href="#" className="hover:text-green-400 transition-colors duration-200">
              Terms of Use
            </a>
            <a href="#" className="hover:text-green-400 transition-colors duration-200">
              Accessibility
            </a>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>Made with</span>
            <Heart className="w-3 h-3 text-red-500 animate-pulse" />
            <span>for music lovers</span>
          </div>
        </div>
      </div>

      {/* Bottom Accent Line */}
      <div className="h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500"></div>
    </footer>
  );
};

export default Footer;
