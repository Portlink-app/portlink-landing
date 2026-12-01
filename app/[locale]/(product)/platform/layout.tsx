import ProductSession from '@/components/acquisition/ProductSession'

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ProductSession product="platform">{children}</ProductSession>
}
