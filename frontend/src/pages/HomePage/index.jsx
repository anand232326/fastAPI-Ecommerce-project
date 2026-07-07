import LoaderComponent from '@/components/ui/LoaderComponent'
import { axiosClient } from '@/utils/axiosClient'
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import EmptyImage from '@/assets/empty.png'
import { Link } from 'react-router-dom'

const HomePage = () => {
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState([])

  const fetchAllProducts = async () => {
    try {
      setLoading(true)
      const response = await axiosClient.get("/products")
      
      // Handle both flat array structures and data enveloped arrays
      const incomingPayload = response.data?.products || response.data 

      // SAFETY SHIELD: Enforce array checking before mutating state
      if (Array.isArray(incomingPayload)) {
        setProducts(incomingPayload)
      } else {
        console.error("API payload did not return an iterable array:", incomingPayload)
        setProducts([]) // Graceful fallback
      }
    } catch (error) {
      toast.error(error?.response?.data?.detail || error.message || "Something went wrong")
      setProducts([]) // Secure empty array fallback on network drop
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAllProducts()
  }, [])

  if (loading) {
    return (
      <div className='min-h-56 flex items-center justify-center'>
        <LoaderComponent />
      </div>
    )
  }

  return (
    <section className="text-gray-600 body-font mx-auto">
      <div className="container px-5 py-10 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
          {/* Defensively evaluate that products is a real array before triggering .map() */}
          {Array.isArray(products) && products.length > 0 ? (
            products.map((cur, i) => (
              <Card key={cur._id || cur.id || i} data={cur} />
            ))
          ) : (
            <div className="col-span-1 md:col-span-2 lg:col-span-3 xl:col-span-4 text-center py-10">
              <img src={EmptyImage} alt="Empty Store" className='mx-auto block w-1/4 mb-4' />
              <h4 className="text-3xl font-bold text-gray-800">Shop Empty</h4>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default HomePage

const Card = ({ data }) => {
  if (!data) return null;

  return (
    // Corrected layout matrix: standard link blocking without inner anchor duplication
    <Link 
      to={`/product/${data.slug || ''}`} 
      className="w-full bg-gray-50 border border-gray-200 block transition-transform duration-200 hover:scale-[1.01]"
    >
      <div className="relative h-48 rounded overflow-hidden">
        <img 
          alt={data.title || "Product Image"} 
          className="object-cover object-top w-full h-full block" 
          src={data.image} 
        />
      </div>
      <div className="p-4">
        <h3 className="text-gray-500 text-xs tracking-widest title-font mb-1">{data.category}</h3>
        <h2 className="text-gray-900 title-font text-lg font-medium">{data.title}</h2>
        <p className="mt-1 font-semibold text-gray-900">&#8377; {data.price}</p>
      </div>
    </Link>
  )
}