import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Story() {
  return (
    <div className="min-h-screen bg-[#f5efe7] text-gray-900 flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative min-h-[calc(100vh-70px)] flex items-center">
          <div className="absolute inset-0">
            <img
              src="https://images.pexels.com/photos/237272/pexels-photo-237272.jpeg?auto=compress&cs=tinysrgb&w=1600"
              alt="Warm evening at Villa Grande"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
          </div>

          <div className="relative max-w-5xl mx-auto px-4 md:px-8 py-20 text-white">
            <p className="text-xs md:text-sm tracking-[0.3em] uppercase text-gray-200 mb-3">
              Our Story
            </p>
            <h1 className="text-4xl md:text-6xl font-serif leading-tight mb-4">
              Villa Grande, a quiet chapter by the sea
            </h1>
            <p className="max-w-2xl text-sm md:text-base font-light text-gray-100 leading-relaxed">
              A coastal retreat born from family gatherings, evening tea, and the
              kind of conversations that stretch long after the sun has set.
            </p>
          </div>
        </section>

        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-2xl md:text-3xl font-serif text-gray-900 mb-6">
                From family villa to curated hideaway
              </h2>
              <p className="text-sm md:text-base text-gray-700 leading-7 mb-4">
                Villa Grande began as a single home on the southern coast of Sri
                Lanka—a place where weekends meant barefoot mornings, sea-salt
                air, and the comfort of knowing everyone gathered around the same
                long table by sunset. Friends became family, and the villa grew
                into a quiet refuge for those who needed a softer pace.
              </p>
              <p className="text-sm md:text-base text-gray-700 leading-7 mb-4">
                As more travellers discovered our corner of the island, we chose
                to grow carefully. Instead of building higher and louder, we
                added suites that felt like private sanctuaries. Natural light,
                linen textures, warm timber, and gentle colour palettes were
                chosen to complement the ocean rather than compete with it.
              </p>
              <p className="text-sm md:text-base text-gray-700 leading-7">
                Villa Grande is still run with the intimacy of a family home:
                doors held open, names remembered, stories listened to. Every
                stay is an invitation to slow down—whether that means a sunrise
                swim, a book by the pool, or doing absolutely nothing at all.
              </p>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-6">
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#b07a61] mb-2">
                  Our philosophy
                </p>
                <p className="text-sm md:text-base text-gray-800 leading-7">
                  We believe luxury is not loud—it&apos;s quiet, attentive, and
                  deeply personal. Fewer rooms mean more time for you: more
                  considered service, more genuine conversations, and spaces that
                  feel truly yours while you are here.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-5">
                  <p className="text-xs uppercase tracking-[0.25em] text-gray-500 mb-1">
                    Since
                  </p>
                  <p className="text-3xl font-serif text-gray-900 mb-1">2012</p>
                  <p className="text-xs text-gray-600">
                    Welcoming guests from across the world to our stretch of
                    coastline.
                  </p>
                </div>
                <div className="bg-white rounded-2xl shadow-sm border border-black/5 p-5">
                  <p className="text-xs uppercase tracking-[0.25em] text-gray-500 mb-1">
                    Suites
                  </p>
                  <p className="text-3xl font-serif text-gray-900 mb-1">16</p>
                  <p className="text-xs text-gray-600">
                    Each one individually detailed, all of them quietly
                    connected by the sea breeze.
                  </p>
                </div>
              </div>

              <div className="bg-[#2f2722] text-white rounded-2xl p-6">
                <p className="text-xs uppercase tracking-[0.25em] text-[#e1b38a] mb-2">
                  A stay at Villa Grande
                </p>
                <p className="text-sm md:text-base leading-7 text-gray-100">
                  Mornings begin with soft light over the water, afternoons drift
                  between pool and veranda, and nights end under a sky full of
                  stars. We take care of the details so your only task is to be
                  present.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
