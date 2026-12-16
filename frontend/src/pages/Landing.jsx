import { Link } from 'react-router-dom'
import { FaFileAlt, FaSearch, FaBriefcase, FaRobot, FaGithub } from 'react-icons/fa'
import { useAuthStore } from '../store/auth.store'

const Landing = () => {
  const { user } = useAuthStore()

  const features = [
    {
      icon: FaFileAlt,
      title: "Resume Builder",
      description: "Create, update, and download a structured resume as a PDF.",
      link: user ? "/resume" : "/login"
    },
    {
      icon: FaRobot,
      title: "AI Analysis",
      description: "Compare a resume PDF with a job description and review skill matches and suggestions.",
      link: user ? "/analysis" : "/login"
    },
    {
      icon: FaBriefcase,
      title: "Application Tracker",
      description: "Keep track of all your job applications, interviews, and follow-ups in one place.",
      link: user ? "/applications" : "/login"
    },
    {
      icon: FaSearch,
      title: "Job Search",
      description: "Search job listings by keyword, location, and available filters.",
      link: user ? "/job-search" : "/login"
    }
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white relative overflow-hidden">
      <div className="professional-background relative z-10 pt-4 pb-6 sm:pb-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center lg:flex-row lg:items-center lg:justify-between lg:text-left gap-5 sm:gap-8 lg:gap-20 max-w-7xl mx-auto lg:min-h-[calc(100vh-200px)]">
          <div className="w-full lg:w-2/5 space-y-4 sm:space-y-6 lg:space-y-8 pt-2 sm:pt-4 lg:pt-8">
            <div className="space-y-4 sm:space-y-6">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight">
                Your Path to{' '}
                <span className="text-green-400">
                  Career Success
                </span>
                <br className="hidden sm:block" />
                <span className="sm:hidden"> </span>
                Starts Here
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-gray-300 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Create resumes, compare them with job descriptions, find job listings, and keep your applications organized.
              </p>
            </div>

            <div className="pt-2 sm:pt-4">
              <Link
                to="/signup"
                className="inline-block px-6 sm:px-8 py-2.5 sm:py-3 bg-green-400 hover:bg-green-500 text-black font-medium rounded-md transition-all duration-200 text-sm sm:text-base"
              >
                Get Started
              </Link>
            </div>
          </div>

          <div className="w-full lg:w-3/5 flex items-center justify-center lg:min-h-125">
            <div
              aria-hidden="true"
              className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg rounded-2xl border border-slate-700/80 bg-slate-900/90 p-4 sm:p-6 shadow-2xl shadow-black/30"
            >
              <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                <div>
                  <p className="text-sm font-semibold text-white">Career workspace</p>
                  <p className="mt-1 text-xs text-slate-400">A clearer view of your next step</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
                  <FaBriefcase className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-4">
                  <p className="text-xs font-medium text-slate-400">RESUME</p>
                  <div className="mt-4 space-y-2">
                    <div className="h-2 w-3/4 rounded bg-slate-600" />
                    <div className="h-2 w-full rounded bg-slate-800" />
                    <div className="h-2 w-5/6 rounded bg-slate-800" />
                    <div className="h-2 w-2/3 rounded bg-slate-800" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-emerald-300">Build and refine</p>
                </div>
                <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-4">
                  <p className="text-xs font-medium text-slate-400">JOB SEARCH</p>
                  <div className="mt-4 flex h-16 items-end gap-2">
                    <div className="h-8 flex-1 rounded-t bg-emerald-500/50" />
                    <div className="h-12 flex-1 rounded-t bg-emerald-400/70" />
                    <div className="h-10 flex-1 rounded-t bg-emerald-500/40" />
                    <div className="h-14 flex-1 rounded-t bg-emerald-300/80" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-sky-300">Find opportunities</p>
                </div>
              </div>
              <div className="mt-3 rounded-xl border border-slate-700 bg-slate-950/70 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-200">Application tracking</p>
                  <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-300">Stay organized</span>
                </div>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-slate-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-2 w-1/3 rounded bg-slate-600" />
                      <div className="h-2 w-1/2 rounded bg-slate-800" />
                    </div>
                    <div className="h-5 w-16 rounded-full bg-sky-400/10" />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-slate-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-2 w-2/5 rounded bg-slate-600" />
                      <div className="h-2 w-1/3 rounded bg-slate-800" />
                    </div>
                    <div className="h-5 w-16 rounded-full bg-violet-400/10" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 pt-3 sm:pt-4 pb-8 px-4 sm:px-6 lg:px-8 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-5 sm:mb-8 lg:mb-12">
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4"> Powerful Features</h2>
            <p className="text-gray-400 text-sm sm:text-base lg:text-lg mb-2">Everything you need to land your dream job</p>
            <p className="text-gray-500 text-xs sm:text-sm lg:text-base max-w-3xl mx-auto px-2">
              Use one workspace to manage your resume, explore job listings, and follow your application progress.
            </p>
          </div>

          <div className="flex justify-center">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 auto-rows-fr max-w-6xl w-full">
              <Link
                to={features[0].link}
                className="sm:col-span-2 lg:col-span-2 lg:row-span-2 bg-linear-to-br from-green-500/10 via-[#1a1a1a] to-[#1a1a1a] border border-green-500/20 rounded-2xl lg:rounded-3xl p-4 sm:p-6 lg:p-8 hover:border-green-500/60 transition-all duration-500 transform hover:scale-[1.02] hover:-rotate-1 group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 bg-green-500/5 rounded-full blur-2xl group-hover:bg-green-500/10 transition-all duration-500"></div>
                <div className="relative z-10 h-full flex flex-col justify-between min-h-50 sm:min-h-62.5 lg:min-h-75">
                  <div>
                    <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-green-500/20 rounded-xl lg:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                      <FaFileAlt className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-green-400" />
                    </div>
                    <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-2 group-hover:text-green-400 transition-colors">
                      📝 Resume Builder
                    </h3>
                    <p className="text-green-400/80 text-xs sm:text-sm font-medium mb-3 sm:mb-4">Create, edit, and export</p>
                    <p className="text-gray-300 text-xs sm:text-sm lg:text-base leading-relaxed mb-3 sm:mb-4">
                      Add your experience, education, projects, and skills, then review the live preview and export your resume as a PDF.
                    </p>
                    <p className="text-gray-400 text-xs sm:text-sm leading-relaxed hidden lg:block">
                      Optional Gemini-powered writing suggestions can help refine resume content when an API key is configured.
                    </p>
                  </div>
                  <div className="flex items-center text-green-400 font-medium group-hover:translate-x-2 transition-transform duration-300 mt-4">
                    <span className="text-xs sm:text-sm">Get Started</span>
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </div>
                </div>
              </Link>

              <Link
                to={features[1].link}
                className="sm:col-span-2 lg:col-span-2 bg-linear-to-r from-purple-500/10 to-[#1a1a1a] border border-purple-500/20 rounded-2xl lg:rounded-3xl p-4 sm:p-6 hover:border-purple-500/60 transition-all duration-500 transform hover:scale-105 hover:rotate-1 group relative overflow-hidden"
              >
                <div className="absolute -top-4 -right-4 w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-all duration-500"></div>
                <div className="relative z-10 h-full flex flex-col justify-between min-h-45 sm:min-h-50">
                  <div className="flex flex-col sm:flex-row items-start space-y-3 sm:space-y-0 sm:space-x-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-purple-500/20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shrink-0">
                      <FaRobot className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-purple-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-white mb-2 group-hover:text-purple-400 transition-colors">
                        🤖 AI Analysis
                      </h3>
                      <p className="text-purple-400/80 text-xs sm:text-sm font-medium mb-3 sm:mb-4">Smart Resume & Job Matching</p>
                      <p className="text-gray-300 text-xs sm:text-sm lg:text-base leading-relaxed">
                        Applying for a job and not sure if it's the right fit for you? Don't worry! Just paste the job description along with your resume and get instant suggestions on what's wrong and what to fix.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center text-purple-400 font-medium group-hover:translate-x-2 transition-transform duration-300 mt-4 sm:mt-6">
                    <span className="text-xs sm:text-sm">Get Started</span>
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </div>
                </div>
              </Link>

              <Link
                to={features[2].link}
                className="bg-linear-to-br from-blue-500/10 to-[#1a1a1a] border border-blue-500/20 rounded-2xl lg:rounded-3xl p-4 sm:p-6 hover:border-blue-500/60 transition-all duration-500 transform hover:scale-105 hover:-rotate-1 group relative overflow-hidden"
              >
                <div className="absolute -bottom-4 -left-4 w-16 h-16 sm:w-20 sm:h-20 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-all duration-500"></div>
                <div className="relative z-10 h-full flex flex-col justify-between min-h-45 sm:min-h-50">
                  <div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500/20 rounded-xl flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
                      <FaBriefcase className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">
                      📊 Application Tracker
                    </h3>
                    <p className="text-blue-400/80 text-xs font-medium mb-2">Organize Your Job Hunt</p>
                    <p className="text-gray-300 text-xs sm:text-sm leading-relaxed mb-2 sm:mb-3">
                      Keep track of all your applications in one organized dashboard.
                    </p>
                    <p className="text-gray-400 text-xs leading-relaxed mb-2">
                      Applying for jobs is good, but tracking what you've applied for is even more important. Use our platform to stay organized and never miss a follow-up.
                    </p>
                  </div>
                  <div className="flex items-center text-blue-400 font-medium group-hover:translate-x-2 transition-transform duration-300">
                    <span className="text-xs sm:text-sm">Get Started</span>
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </div>
                </div>
              </Link>

              <Link
                to={features[3].link}
                className="bg-linear-to-tl from-yellow-500/10 to-[#1a1a1a] border border-yellow-500/20 rounded-2xl lg:rounded-3xl p-4 sm:p-6 hover:border-yellow-500/60 transition-all duration-500 transform hover:scale-105 hover:rotate-1 group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-12 h-12 sm:w-16 sm:h-16 bg-yellow-500/10 rounded-full blur-lg group-hover:bg-yellow-500/20 transition-all duration-500"></div>
                <div className="relative z-10 h-full flex flex-col justify-between min-h-45 sm:min-h-50">
                  <div>
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
                      <FaSearch className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-white mb-1 group-hover:text-yellow-400 transition-colors">
                      🔍 Job Search
                    </h3>
                    <p className="text-yellow-400/80 text-xs font-medium mb-2">Smart Job Discovery</p>
                    <p className="text-gray-300 text-xs sm:text-sm leading-relaxed mb-2 sm:mb-3">
                      Discover opportunities with intelligent search filters.
                    </p>
                    <p className="text-gray-400 text-xs leading-relaxed mb-2">
                      Searching for a job can be overwhelming. Use our platform to find jobs that are relevant just for you, with smart filtering and personalized recommendations.
                    </p>
                  </div>
                  <div className="flex items-center text-yellow-400 font-medium group-hover:translate-x-2 transition-transform duration-300">
                    <span className="text-xs sm:text-sm">Get Started</span>
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <footer className="relative z-10 bg-[#0a0a0a] border-t border-gray-800 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center">
            <div className="flex justify-center items-center text-xs sm:text-sm text-gray-400">
              <a
                href="https://github.com/Rohitpatil990/JobWallah"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 hover:text-gray-300 transition-colors"
              >
                <FaGithub className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>JobWallah on GitHub</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing