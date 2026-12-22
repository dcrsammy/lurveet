export const metadata = { title: "About" }
const html = "<main class=\"pad two\"><div><h1>About Lurveet</h1><p>Lurveet brings bold African print into British wardrobes.</p><p class=\"note\">Your sister's story goes here: how she started, where the fabric comes from and who makes the pieces.</p></div><div class=\"frame\"><img src=\"/img/hero.jpg\" alt=\"Lurveet spiral print dress\"></div></main>"
export default function Page() { return <div dangerouslySetInnerHTML={{ __html: html }} /> }
