// The trial home page became the home page (owner, 31 ธ.ค.). Links already shared land here and move on, with their ?to=.
export default function Page() {
  return (
    <main style={{ padding: "140px 16px", textAlign: "center" }}>
      <script dangerouslySetInnerHTML={{ __html: "location.replace('/hamtercocol/next/' + location.search + location.hash)" }} />
      <noscript><meta httpEquiv="refresh" content="0; url=/hamtercocol/next/" /></noscript>
      <a href="/hamtercocol/next/">ไปหน้าแรก</a>
    </main>
  );
}
