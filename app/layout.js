import './globals.css'

export const metadata = {
  title: 'ListingWords - AI Real Estate Content Generator',
  description: 'Drop listing photos, get professional MLS descriptions, social media content, and email templates instantly.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
