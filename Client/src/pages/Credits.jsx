import { useState } from "react"
import { dummyPlans } from "../assets/assets"
import { useAppContext } from "../context/useAppContext"


const Credits = () => {

   const [plans] = useState(dummyPlans)
   const { request } = useAppContext()

   const purchasePlan = async (planId) => {
     try {
       const data = await request('/api/credit/purchase', { method: 'POST', body: JSON.stringify({ planId }) })
       window.location.assign(data.url)
     } catch (error) {
       alert(error.message || 'Unable to start checkout.')
     }
   }

  return (
    <div className="max-w-7xl min-h-0 overflow-y-auto mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h2 className="text-3xl font-semibold tracking-tight text-center mb-10">Choose your credit plan</h2>


      <div className="flex flex-wrap justify-center gap-8">
        {plans.map((plan) => (
          <div key={plan._id} className={`border rounded-3xl shadow-sm p-6 w-full max-w-xs flex flex-col ${plan._id === "pro" ? "bg-[var(--soft)] border-[var(--accent)]" : "border-[var(--line)]"}`}>

            <div className="flex-1">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{plan.name}</h3>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-300 mb-4" >${plan.price}


           <span className="text-base font-normal text-gray-600 dark:text-purple-200">{'' }/ {plan.credits} credits</span>
            </p>
            <ul className="list-disc list-inside text-sm text-gray-700 dark:text-purple-200 space-y-1">

              {plan.features.map((feature,index) =>(
            <li key = {index}> {feature}</li>
              ))}
            </ul>
            </div>
          <button type="button" onClick={() => purchasePlan(plan._id)} className="mt-6 primary">

            Buy Now
            
          </button>
          </div>
        ))}
      </div>
      </div>
  )
}



export default Credits
