import { dummyPublishedImages } from '../assets/assets'

const Community = () => {

  const images = dummyPublishedImages
  return (
    <div className='p-5 pt-10 xl:px-12 2xl:px-20 w-full mx-auto min-h-0 overflow-y-auto'>
      <h2 className='text-3xl tracking-tight font-semibold mb-6'>
        Explore the gallery
      </h2>


      {images.length > 0 ?(
        <div className='grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4'>

          {images.map((item , index ) =>(

            <a key={index} href={item.imageUrl} target="_blank" rel="noreferrer" className="relative group block rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">


              <img src={item.imageUrl} alt={`Community artwork by ${item.userName}`} className='w-full h-40 md:h-50 2xl:h-62 object-cover group-hover:scale-105 transition-transform duration-300 ease-in-out'/>

              <p className='absolute bottom-0 right-0 text-xs bg-black/50 backdrop-blur text-white px-4 py-1 rounded-t-xl opacity-0 group-hover:opacity-100 transition duration-300 '>Created by {item.userName}</p>
            </a>
          ) )}
        </div>
      ) : (
        <p className='text-center text-gray-600 dark:text-purple-200 mt-10'>
      No images Available</p>
      )}
      </div>
  )
}

export default Community
