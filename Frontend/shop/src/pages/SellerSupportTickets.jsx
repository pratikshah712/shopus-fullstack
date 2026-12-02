import Header from '../comon/header'
import Footer from '../comon/footer'
import SupportTicketCenter from '../comon/SupportTicketCenter'

function SellerSupportTickets() {
  return (
    <>
      <Header />
      <main className="container footer-padding">
        <h1 className="heading mb-4">Product support tickets</h1>
        <SupportTicketCenter />
      </main>
      <Footer />
    </>
  )
}

export default SellerSupportTickets
