import InvoiceMatchingModule from '../../src/components/invoice-matching/InvoiceMatchingModule'

export default function InvoicesPage() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Invoice Processing</h1>
        <p className="text-gray-400 mt-2">Manage and verify vendor invoices against POs and GRNs</p>
      </div>

      <InvoiceMatchingModule />
    </div>
  )
}

