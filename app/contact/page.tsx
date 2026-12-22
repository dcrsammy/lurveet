export const metadata = { title: "Contact" }
const html = "<main class=\"pad\"><h1>Contact us</h1><p class=\"note\">Her email, phone and Instagram go here.</p></main>"
export default function Page() { return <div dangerouslySetInnerHTML={{ __html: html }} /> }
