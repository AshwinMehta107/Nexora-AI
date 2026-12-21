import { assets } from '../assets/assets'

export default function Brand({ large = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src={assets.logo} alt="" className={large ? 'size-14' : 'size-11'} />
      <div>
        <p className={`font-bold tracking-tight text-gray-950 dark:text-white ${large ? 'text-3xl' : 'text-[22px]'}`}>Nexora AI</p>
        <p className={`text-purple-700 dark:text-purple-300 ${large ? 'text-base' : 'text-sm'}`}>Intelligent AI Assistant</p>
      </div>
    </div>
  )
}
