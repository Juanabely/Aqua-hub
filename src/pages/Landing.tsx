import React from 'react';
import { Link } from 'react-router';
import { ArrowRightIcon, CheckCircleIcon, UserIcon } from '../icons';
import { DollarLineIcon, ChatIcon } from '../icons';
import PageMeta from '../components/common/PageMeta';
import SimpleDonationButton from '../components/payments/SimpleDonationButton';

export default function Landing() {
  return (
    <>
      <PageMeta
        title="Aqua Reach Hub - Clean Water for All Communities"
        description="Join our mission to provide sustainable water solutions to underserved communities. Donate, volunteer, or support our water projects today."
      />
      
      {/* Hero Section */}
      <section className="relative min-h-screen bg-gradient-to-br from-brand-600 via-brand-500 to-cyan-600 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-white/5"></div>
        </div>

        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Content */}
            <div className="text-white space-y-6 lg:space-y-8 animate-fade-in-up order-2 lg:order-1">
              <div className="inline-flex items-center px-3 py-2 sm:px-4 bg-white/20 backdrop-blur-sm rounded-full text-xs sm:text-sm font-medium">
                <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                Featured Project
              </div>
              
              <div className="space-y-3 sm:space-y-4">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                  Bringing Clean Water to Communities
                </h1>
                <p className="text-lg sm:text-xl md:text-2xl text-blue-100 font-light">
                  Every drop counts in transforming lives
                </p>
                <p className="text-base sm:text-lg text-blue-100 max-w-lg">
                  Join our mission to provide sustainable water solutions to underserved communities. Together, we can make clean water accessible to everyone.
                </p>
              </div>

              {/* Progress Card */}
              <div className="bg-white/10 backdrop-blur-md rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/20">
                <div className="flex justify-between items-center mb-3 sm:mb-4">
                  <div>
                    <p className="text-blue-100 text-xs sm:text-sm">Raised</p>
                    <p className="text-xl sm:text-2xl font-bold">$75,000</p>
                  </div>
                  <div className="text-right">
                    <p className="text-blue-100 text-xs sm:text-sm">Goal</p>
                    <p className="text-lg sm:text-xl font-semibold">$100,000</p>
                  </div>
                </div>
                
                <div className="w-full bg-white/20 rounded-full h-2 sm:h-3 mb-3 sm:mb-4">
                  <div 
                    className="bg-gradient-to-r from-green-400 to-cyan-400 h-2 sm:h-3 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: "75%" }}
                  ></div>
                </div>
                
                <div className="flex justify-between items-center">
                  <p className="text-blue-100 text-xs sm:text-sm">45 days left</p>
                  <p className="text-xs sm:text-sm font-medium">75% funded</p>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <Link
                  to="/signup"
                  className="group bg-white text-brand-600 px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold text-base sm:text-lg hover:bg-blue-50 transition-all duration-300 flex items-center justify-center"
                >
                  Sign Up 
                  <ArrowRightIcon className="ml-2 w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/signup"
                  className="group border-2 border-white text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg sm:rounded-xl font-semibold text-base sm:text-lg hover:bg-white hover:text-brand-600 transition-all duration-300 flex items-center justify-center"
                >
                  Learn More
                </Link>
              </div>
            </div>

            {/* Hero Image */}
            <div className="relative animate-fade-in-right order-1 lg:order-2">
              <div className="relative z-10 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl sm:shadow-2xl">
                <img 
                  src="/images/cards/water.png"
                  alt="Clean water project in action"
                  className="w-full h-[300px] sm:h-[400px] lg:h-[500px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
              </div>
              
              {/* Floating Stats - Hidden on small screens, visible on medium+ */}
              <div className="hidden sm:block absolute -bottom-4 sm:-bottom-6 -left-4 sm:-left-6 bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-xl animate-float z-20">
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircleIcon className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm sm:text-base">2,847</p>
                    <p className="text-xs sm:text-sm text-gray-600">People Helped</p>
                  </div>
                </div>
              </div>
              
              <div className="hidden sm:block absolute -top-4 sm:-top-6 -right-4 sm:-right-6 bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-xl animate-float-delayed z-20">
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <UserIcon className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm sm:text-base">15</p>
                    <p className="text-xs sm:text-sm text-gray-600">Communities</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Mobile Stats - Visible only on small screens */}
          <div className="sm:hidden mt-8 grid grid-cols-2 gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircleIcon className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-bold text-white">2,847</p>
                  <p className="text-xs text-blue-100">People Helped</p>
                </div>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <UserIcon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-bold text-white">15</p>
                  <p className="text-xs text-blue-100">Communities</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* How You Can Help Section */}
      <section className="py-16 sm:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16 animate-fade-in-up">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6">
              How can you help us?
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
              You can support us by donating, volunteering your time, or providing water supplies. 
              Every effort makes a difference!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Give Donation */}
            <div className="group bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-fade-in-up">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-green-50 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                <DollarLineIcon className="w-7 h-7 sm:w-8 sm:h-8 text-green-600" />
              </div>
              
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
                Give Donation
              </h3>
              
              <p className="text-gray-600 leading-relaxed mb-4 sm:mb-6 text-sm sm:text-base">
                Your donation supports essential water infrastructure and helps communities in need. Every contribution makes a difference!
              </p>
              
              <SimpleDonationButton
                variant="primary"
                size="lg"
                className="w-full"
              >
                Get Started
              </SimpleDonationButton>
            </div>

            {/* Become Volunteer */}
            <div className="group bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-fade-in-up sm:col-span-2 lg:col-span-1" style={{ animationDelay: "200ms" }}>
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-50 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                <UserIcon className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" />
              </div>
              
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
                Become Volunteer
              </h3>
              
              <p className="text-gray-600 leading-relaxed mb-4 sm:mb-6 text-sm sm:text-base">
                Join us in making a difference! Volunteer and be a part of our community projects—every effort matters!
              </p>
              
              <button className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base hover:shadow-lg transition-all duration-300 group-hover:scale-105">
                Get Started
              </button>
            </div>

            {/* Provide Water Supply */}
            <div className="group bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-fade-in-up sm:col-span-2 lg:col-span-1" style={{ animationDelay: "400ms" }}>
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-purple-50 rounded-xl sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                <ChatIcon className="w-7 h-7 sm:w-8 sm:h-8 text-purple-600" />
              </div>
              
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
                Provide Water Supply
              </h3>
              
              <p className="text-gray-600 leading-relaxed mb-4 sm:mb-6 text-sm sm:text-base">
                Donate water supplies to help us combat water scarcity and support families in need. Every contribution counts!
              </p>
              
              <button className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base hover:shadow-lg transition-all duration-300 group-hover:scale-105">
                Get Started
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 animate-fade-in-up">
              Featured Water Projects
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              See the impact of your donations in action. These are some of our ongoing and completed projects bringing clean water to communities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Project 1: Kibera Water Well */}
            <div className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-fade-in-up">
              <div className="relative h-48 sm:h-56 bg-gradient-to-br from-blue-400 to-cyan-600 flex items-center justify-center">
                <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                <div className="relative text-center text-white p-4">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <DollarLineIcon className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-lg font-semibold">Clean Water Well</h4>
                </div>
              </div>
              
              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">
                  Kibera Community Well
                </h3>
                
                <p className="text-gray-600 mb-4 text-sm sm:text-base leading-relaxed">
                  Providing clean water access to over 500 families in Kibera slum through a sustainable water well project.
                </p>
                
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Progress</span>
                    <span>75% Complete</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-blue-500 to-cyan-600 h-2 rounded-full" style={{ width: "75%" }}></div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">Raised</p>
                    <p className="text-lg font-bold text-gray-900">KES 750,000</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Goal</p>
                    <p className="text-lg font-bold text-gray-900">KES 1,000,000</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Project 2: School Water System */}
            <div className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              <div className="relative h-48 sm:h-56 bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center">
                <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                <div className="relative text-center text-white p-4">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <UserIcon className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-lg font-semibold">School Water System</h4>
                </div>
              </div>
              
              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">
                  Mathare Primary School
                </h3>
                
                <p className="text-gray-600 mb-4 text-sm sm:text-base leading-relaxed">
                  Installing water filtration and storage systems for 800 students to ensure safe drinking water during school hours.
                </p>
                
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Progress</span>
                    <span>90% Complete</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full" style={{ width: "90%" }}></div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">Raised</p>
                    <p className="text-lg font-bold text-gray-900">KES 450,000</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Goal</p>
                    <p className="text-lg font-bold text-gray-900">KES 500,000</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Project 3: Rural Water Pipeline */}
            <div className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-fade-in-up md:col-span-2 lg:col-span-1" style={{ animationDelay: "400ms" }}>
              <div className="relative h-48 sm:h-56 bg-gradient-to-br from-purple-400 to-pink-600 flex items-center justify-center">
                <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                <div className="relative text-center text-white p-4">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <ChatIcon className="w-8 h-8 text-white" />
                  </div>
                  <h4 className="text-lg font-semibold">Water Pipeline</h4>
                </div>
              </div>
              
              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">
                  Kajiado Rural Pipeline
                </h3>
                
                <p className="text-gray-600 mb-4 text-sm sm:text-base leading-relaxed">
                  Building a 15km water pipeline to connect remote villages in Kajiado to the main water supply system.
                </p>
                
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>Progress</span>
                    <span>45% Complete</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-600 h-2 rounded-full" style={{ width: "45%" }}></div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">Raised</p>
                    <p className="text-lg font-bold text-gray-900">KES 2,250,000</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Goal</p>
                    <p className="text-lg font-bold text-gray-900">KES 5,000,000</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* View All Projects Button */}
          <div className="text-center mt-12 sm:mt-16 animate-fade-in-up" style={{ animationDelay: "600ms" }}>
            <button className="bg-gradient-to-r from-blue-600 to-cyan-700 text-white px-8 sm:px-12 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold text-base sm:text-lg hover:shadow-2xl transition-all duration-300 hover:scale-105">
              View All Projects
            </button>
          </div>
        </div>
      </section>

      {/* News/Blog Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 animate-fade-in-up">
              Latest Updates
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              Stay informed about our latest projects, community impact, and water access initiatives across Kenya.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* News Article 1 */}
            <article className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-fade-in-up">
              <div className="relative h-48 sm:h-56 bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center">
                <div className="text-center p-6">
                  <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <DollarLineIcon className="w-8 h-8 text-white" />
                  </div>
                  <p className="text-sm text-blue-600 font-semibold">Dec 15, 2024</p>
                </div>
              </div>
              
              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                  New Water Well Completed in Turkana
                </h3>
                
                <p className="text-gray-600 mb-4 text-sm sm:text-base leading-relaxed">
                  Thanks to community donations, we've successfully completed a new water well that now serves over 300 families in rural Turkana County.
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-600 font-semibold">Read More →</span>
                  <span className="text-xs text-gray-500">5 min read</span>
                </div>
              </div>
            </article>

            {/* News Article 2 */}
            <article className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              <div className="relative h-48 sm:h-56 bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center">
                <div className="text-center p-6">
                  <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <UserIcon className="w-8 h-8 text-white" />
                  </div>
                  <p className="text-sm text-green-600 font-semibold">Dec 10, 2024</p>
                </div>
              </div>
              
              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 group-hover:text-green-600 transition-colors">
                  Community Training Program Launch
                </h3>
                
                <p className="text-gray-600 mb-4 text-sm sm:text-base leading-relaxed">
                  We've launched a new training program to teach local communities about water conservation and maintenance of water systems.
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-green-600 font-semibold">Read More →</span>
                  <span className="text-xs text-gray-500">3 min read</span>
                </div>
              </div>
            </article>

            {/* News Article 3 */}
            <article className="group bg-white rounded-xl sm:rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 animate-fade-in-up md:col-span-2 lg:col-span-1" style={{ animationDelay: "400ms" }}>
              <div className="relative h-48 sm:h-56 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                <div className="text-center p-6">
                  <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ChatIcon className="w-8 h-8 text-white" />
                  </div>
                  <p className="text-sm text-purple-600 font-semibold">Dec 5, 2024</p>
                </div>
              </div>
              
              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">
                  Partnership with Local Government
                </h3>
                
                <p className="text-gray-600 mb-4 text-sm sm:text-base leading-relaxed">
                  AquaHub has partnered with Nairobi County to expand water access initiatives and improve infrastructure in underserved areas.
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-purple-600 font-semibold">Read More →</span>
                  <span className="text-xs text-gray-500">4 min read</span>
                </div>
              </div>
            </article>
          </div>

          {/* View All News Button */}
          <div className="text-center mt-12 sm:mt-16 animate-fade-in-up" style={{ animationDelay: "600ms" }}>
            <button className="bg-gradient-to-r from-gray-600 to-gray-700 text-white px-8 sm:px-12 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold text-base sm:text-lg hover:shadow-2xl transition-all duration-300 hover:scale-105">
              View All Updates
            </button>
          </div>
        </div>
      </section>

      {/* Urgent Donation Call-to-Action */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-r from-red-500 via-pink-500 to-orange-500 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center bg-white bg-opacity-20 text-white px-4 py-2 rounded-full text-sm font-semibold mb-6 animate-fade-in-up">
              <span className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></span>
              URGENT: Water Crisis
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white mb-6 sm:mb-8 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              Every Drop Counts
            </h2>
            
            <p className="text-lg sm:text-xl lg:text-2xl text-white/90 mb-8 sm:mb-12 leading-relaxed animate-fade-in-up" style={{ animationDelay: "400ms" }}>
              <strong>2.1 million people</strong> in Kenya lack access to clean water. Your donation today can change a life forever. 
              Just <strong>KES 500</strong> can provide clean water for a family for an entire month.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center mb-8 sm:mb-12 animate-fade-in-up" style={{ animationDelay: "600ms" }}>
              <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl px-6 py-4 text-white">
                <div className="text-2xl sm:text-3xl font-bold">KES 500</div>
                <div className="text-sm opacity-90">1 Month Clean Water</div>
              </div>
              <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl px-6 py-4 text-white">
                <div className="text-2xl sm:text-3xl font-bold">KES 2,000</div>
                <div className="text-sm opacity-90">Water Filter System</div>
              </div>
              <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl px-6 py-4 text-white">
                <div className="text-2xl sm:text-3xl font-bold">KES 10,000</div>
                <div className="text-sm opacity-90">Community Well Access</div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center animate-fade-in-up" style={{ animationDelay: "800ms" }}>
              <button className="bg-white text-red-600 px-8 sm:px-12 py-4 sm:py-5 rounded-xl sm:rounded-2xl font-bold text-lg sm:text-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 hover:bg-gray-50">
                Donate Now - Save Lives
              </button>
              <button className="border-2 border-white text-white px-8 sm:px-12 py-4 sm:py-5 rounded-xl sm:rounded-2xl font-semibold text-lg sm:text-xl hover:bg-white hover:text-red-600 transition-all duration-300 hover:scale-105">
                Learn More
              </button>
            </div>
            
            <p className="text-white/80 text-sm sm:text-base mt-6 sm:mt-8 animate-fade-in-up" style={{ animationDelay: "1000ms" }}>
              🔒 Secure payments • 💯 100% of donations go to water projects • 📊 Track your impact
            </p>
          </div>
        </div>
      </section>

      {/* Newsletter Signup and Footer */}
      <footer className="bg-gray-900 text-white">
        {/* Newsletter Section */}
        <div className="border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="text-center max-w-3xl mx-auto">
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 animate-fade-in-up">
                Stay Updated on Our Impact
              </h3>
              <p className="text-gray-300 text-lg mb-8 sm:mb-12 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
                Get monthly updates on our water projects, success stories, and how your donations are making a difference.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto animate-fade-in-up" style={{ animationDelay: "400ms" }}>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button className="bg-gradient-to-r from-blue-600 to-cyan-700 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105 whitespace-nowrap">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12">
            {/* Company Info */}
            <div className="lg:col-span-2">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center mr-3">
                  <DollarLineIcon className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold">AquaHub</span>
              </div>
              <p className="text-gray-300 text-base leading-relaxed mb-6 max-w-md">
                Bringing clean, safe water to communities across Kenya. Together, we're building a future where everyone has access to this basic human right.
              </p>
              <div className="flex space-x-4">
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                  <span className="text-sm font-bold">f</span>
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                  <span className="text-sm font-bold">t</span>
                </div>
                <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-gray-700 transition-colors cursor-pointer">
                  <span className="text-sm font-bold">in</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-semibold mb-6">Quick Links</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Our Projects</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">How to Help</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Success Stories</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-lg font-semibold mb-6">Support</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Donate</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Volunteer</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Partner with Us</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">FAQ</a></li>
                <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Help Center</a></li>
              </ul>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm mb-4 sm:mb-0">
              © 2024 AquaHub. All rights reserved. Bringing clean water to communities across Kenya.
            </p>
            <div className="flex space-x-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
