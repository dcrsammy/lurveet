export const metadata = { title: "Privacy" }
const html = "<main class=\"pad\"><h1>Privacy policy</h1><p class=\"note\">Not written yet. It must cover what customer data is collected, why, who processes it, how long it is kept and customer rights under UK GDPR.</p></main>"
export default function Page() { return <div dangerouslySetInnerHTML={{ __html: html }} /> }
