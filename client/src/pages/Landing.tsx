/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Play,
  Tag,
  Upload,
  ScanLine,
  Sparkles,
  Table2,
  ShieldCheck,
  FileCode2,
  Bot,
  MessageCircle,
  Package,
  X,
} from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Brand, Credit, WhatsApp, Status, Button } from "@/components/SajjaUI";
import { useApi, money, Product } from "@/lib/api";
import { CREDIT } from "@shared/credits";
import SajjaFilm from "@/components/SajjaFilm";
gsap.registerPlugin(useGSAP);
const shelf =
  "/manus-storage/public/async-images/YcUVK83KOeW8f0u9hEe4g4/image-1.webp";
const workflow = [
  {
    icon: Upload,
    title: "Bring your catalog",
    text: "Import a Shopify or WooCommerce CSV. No API keys needed.",
  },
  {
    icon: ScanLine,
    title: "Know what’s missing",
    text: "Every product scored. Every blocker explained.",
  },
  {
    icon: Sparkles,
    title: "Find the hidden facts",
    text: "Turn facts in your descriptions into evidence-backed suggestions.",
  },
  {
    icon: Table2,
    title: "Put it all in order",
    text: "Review, edit and approve your catalog in one workspace.",
  },
  {
    icon: ShieldCheck,
    title: "Make it India-ready",
    text: "Mandatory declarations, always approved by a person.",
  },
  {
    icon: FileCode2,
    title: "Prepare clean feeds",
    text: "Generate structured product data for shopping assistants.",
  },
  {
    icon: Bot,
    title: "Test your readiness",
    text: "See what clearly labelled simulated agents pick, and why.",
  },
];
export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  const demo = useApi<any>("/public/demo");
  const [before, setBefore] = useState(false);
  const [step, setStep] = useState(0);
  const [nav, setNav] = useState(false);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hero-copy > *", {
          y: 16,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
        });
        gsap.from(".hero-art", {
          opacity: 0,
          y: 16,
          duration: 1.1,
          ease: "power3.out",
          delay: 0.15,
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );
  const product: Product | undefined = demo.data?.products?.[0];
  return (
    <div ref={root} className="landing">
      <header className="public-nav">
        <div className="wrap nav-inner">
          <Brand />
          <nav className={nav ? "open" : ""}>
            <a href="#how-it-works">How it works</a>
            <a href="#india-ready">Made for India</a>
            <a href="#agencies">For agencies</a>
            <Link to="/guides">
              Guides <ArrowUpRight size={13} />
            </Link>
          </nav>
          <div className="nav-actions">
            <Link to="/login" className="sign-in">
              Sign in
            </Link>
            <Link to="/login?demo=owner" className="btn primary">
              Try the demo <ArrowRight size={16} />
            </Link>
            <Button
              variant="ghost mobile-menu"
              onClick={() => setNav(!nav)}
              aria-label="Toggle navigation"
            >
              <ChevronDown />
            </Button>
          </div>
        </div>
      </header>
      <main>
        <section className="hero wrap">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="tiny-tag">
                <Tag size={13} />
              </span>{" "}
              A better catalog. A better chance.
            </span>
            <h1>
              Get your products
              <br />
              picked by{" "}
              <em>
                AI
                <br className="desktop-break" /> shopping agents.
              </em>
            </h1>
            <p>
              Your products deserve to be found. Turn a messy catalog into
              clear, complete data that shopping assistants can understand.
            </p>
            <div className="hero-actions">
              <Link to="/login?demo=owner" className="btn primary">
                Get your catalog ready <ArrowRight size={17} />
              </Link>
              <a
                href="#film"
                className="watch-link"
                onClick={() => {
                  setTimeout(
                    () => document.getElementById("walkthrough-play")?.focus(),
                    300
                  );
                }}
              >
                <span className="play-small">
                  <Play size={13} fill="currentColor" />
                </span>{" "}
                See Sajja in action
              </a>
            </div>
            <div className="hero-note">
              <Check size={14} /> Shopify, WooCommerce or CSV <span>·</span> No
              API keys. No billing.
            </div>
          </div>
          <div className="hero-art">
            <div className="art-caption">
              <span className="status-dot" /> THE READY SHELF
            </div>
            <img
              src={shelf}
              width="720"
              height="540"
              alt="A neatly arranged wooden shelf with cloth, jars and boxes carrying jade readiness tags"
              fetchPriority="high"
            />
            <div className="floating-label">
              <span className="label-icon">
                <Check size={18} />
              </span>
              <div>
                <strong>A little more ready.</strong>
                <span>A lot more discoverable.</span>
              </div>
              <span className="label-tag">
                <Tag size={19} />
              </span>
            </div>
            <div className="art-foot">
              <span>ಸಜ್ಜ / सज्ज / ready</span>
              <span>Made for what you make.</span>
            </div>
          </div>
        </section>
        <SajjaFilm />
        <section className="problem-section">
          <div className="wrap">
            <span className="eyebrow">
              <Tag size={13} /> Good products. Invisible data.
            </span>
            <div className="problem-heading">
              <h2>
                Agents can’t pick
                <br />
                what they can’t understand.
              </h2>
              <p>
                The colour is in a photo. The fabric is buried in a paragraph.
                The size is missing altogether. Your catalog tells half the
                story.
              </p>
            </div>
            <div className="problem-columns">
              <div>
                <span className="problem-line" />
                <h3>Great products get skipped.</h3>
                <p>
                  Shopping assistants need structured facts, not a guessing
                  game.
                </p>
              </div>
              <div>
                <span className="problem-line" />
                <h3>Small gaps make a big difference.</h3>
                <p>
                  A missing size, category or identifier can keep a product out
                  of a feed.
                </p>
              </div>
              <div>
                <span className="problem-line" />
                <h3>You don’t need another spreadsheet.</h3>
                <p>
                  You need one clear place to find the gaps and put them right.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section id="how-it-works" className="workflow-section wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <Tag size={13} /> A thoughtful little workflow
              </span>
              <h2>From messy to shelf-ready.</h2>
            </div>
            <Link to="/login" className="text-link">
              Explore the workspace <ArrowRight size={16} />
            </Link>
          </div>
          <div className="workflow-layout">
            <div className="workflow-list">
              {workflow.map((w, i) => (
                <button
                  className={"workflow-item " + (step === i ? "selected" : "")}
                  key={w.title}
                  onClick={() => setStep(i)}
                >
                  <w.icon size={20} />
                  <div>
                    <h3>{w.title}</h3>
                    {step === i && <p>{w.text}</p>}
                  </div>
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
            <div className="workflow-proof">
              <span className="eyebrow">
                Your catalog, with the gaps filled
              </span>
              <h3>
                Better data.
                <br />
                Not made-up data.
              </h3>
              <p>
                Every suggestion comes with a source. You stay in control of
                what gets accepted.
              </p>
              <div className="fact-card">
                <div>
                  <span>Material</span>
                  <strong>Pure cotton</strong>
                  <Status>Text evidence</Status>
                </div>
                <blockquote>
                  “Made from breathable pure cotton, with an indigo block
                  print.”
                </blockquote>
                <div className="fact-footer">
                  <span>Source: product description</span>
                  <strong>96% confidence</strong>
                </div>
              </div>
              <div className="fact-card uncertain">
                <div>
                  <span>Country of origin</span>
                  <strong>Needs your input</strong>
                  <ShieldCheck size={18} />
                </div>
                <p>Never inferred. Never filled by default.</p>
              </div>
            </div>
          </div>
        </section>
        <section className="before-section wrap">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <Tag size={13} /> The difference is in the details
              </span>
              <h2>Same product. A clearer story.</h2>
            </div>
            <div className="segmented">
              <button
                className={!before ? "active" : ""}
                onClick={() => setBefore(false)}
              >
                Before
              </button>
              <button
                className={before ? "active" : ""}
                onClick={() => setBefore(true)}
              >
                After review
              </button>
            </div>
          </div>
          <div className="before-example">
            <div className="before-photo">
              {product?.image && (
                <img
                  src={product.image}
                  width="300"
                  height="300"
                  alt={product.title}
                  loading="lazy"
                />
              )}
              <span className="small muted">Fictional demo product</span>
            </div>
            <div className="before-fields">
              <Status tone={before ? "ready" : "todo"}>
                {before ? "Facts organised" : "Details need attention"}
              </Status>
              <h3>
                {before
                  ? "Hampi pure cotton indigo block-print kurta"
                  : (product?.title ?? "Indigo cotton kurta")}
              </h3>
              <p>
                {before
                  ? "A clear title and structured attributes help agents understand what the product actually is."
                  : "The product is there. Its key attributes aren’t where a shopping agent expects them."}
              </p>
              <div className="attribute-list">
                <div>
                  <span>Material</span>
                  <strong>{before ? "Pure cotton" : "Not structured"}</strong>
                </div>
                <div>
                  <span>Colour</span>
                  <strong>{before ? "Indigo" : "Only in description"}</strong>
                </div>
                <div>
                  <span>Country of origin</span>
                  <strong className="amber-text">Needs a person’s input</strong>
                </div>
              </div>
              <span className="small muted">
                Illustrative transformation using demo facts. No product claims
                are added.
              </span>
            </div>
          </div>
        </section>
        <section id="india-ready" className="india-section">
          <div className="wrap india-layout">
            <div>
              <span className="eyebrow">
                <ShieldCheck size={15} /> Made for India. Carefully.
              </span>
              <h2>
                Ready for agents.
                <br />
                <em>Accountable to people.</em>
              </h2>
              <p>
                Packaged goods need more than a good description. Sajja flags
                missing India declarations and keeps legal details in human
                hands.
              </p>
              <Link to="/login" className="btn secondary">
                Review your declarations <ArrowRight size={16} />
              </Link>
            </div>
            <div className="declaration-proof">
              <div className="section-heading">
                <h3>Packaged goods declarations</h3>
                <ShieldCheck size={20} />
              </div>
              {[
                "Manufacturer or importer details",
                "Country of origin",
                "Generic name and net quantity",
                "MRP inclusive of all taxes",
                "Consumer care details",
              ].map(t => (
                <div className="declaration-line" key={t}>
                  <Check size={16} />
                  <span>{t}</span>
                </div>
              ))}
              <div className="info-note">
                <ShieldCheck size={16} />
                <span>
                  Accepted only by an Owner or Compliance reviewer. Never
                  guessed by AI.
                </span>
              </div>
            </div>
          </div>
        </section>
        <section id="agencies" className="agency-section wrap">
          <span className="eyebrow">
            <Tag size={13} /> For the people behind the stores
          </span>
          <h2>
            One studio. Many stores.
            <br />A little less catalog chaos.
          </h2>
          <p>
            Switch between stores, give your team the right permissions and
            share a clear picture of catalog readiness. Built for brands and the
            agencies that help them grow.
          </p>
          <div className="agency-details">
            <span>
              <Check size={16} /> Separate workspaces
            </span>
            <span>
              <Check size={16} /> Role-based review
            </span>
            <span>
              <Check size={16} /> Readiness reports
            </span>
            <span>
              <Check size={16} /> No billing in demo mode
            </span>
          </div>
          <Link to="/login" className="btn primary">
            Meet your new workspace <ArrowRight size={16} />
          </Link>
        </section>
        <section className="faq-section wrap">
          <h2>A few things worth knowing.</h2>
          <div>
            {[
              {
                q: "Does Sajja connect to real shopping assistants?",
                a: "The agent tests are simulations, clearly labelled throughout the app. They help you understand data gaps; they do not guarantee visibility in a real assistant.",
              },
              {
                q: "Do I need Shopify or WooCommerce API keys?",
                a: "No. You can import your store’s own CSV export and download your approved changes. API adapters are simulated.",
              },
              {
                q: "Will Sajja invent missing product facts?",
                a: "No. Suggestions carry evidence. Unknown facts stay unknown. Origin and legal declarations must be supplied by a person.",
              },
              {
                q: "Does Sajja take payments or handle checkout?",
                a: "No. Sajja prepares catalog data. It does not process payments, and the demo has no billing.",
              },
            ].map(f => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <ChevronDown size={18} />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="contact-section">
          <div className="wrap contact-inner">
            <div>
              <span className="eyebrow">
                Good things start with a conversation.
              </span>
              <h2>Let’s get your catalog ready.</h2>
              <p>Questions about Sajja? Talk to the people who made it.</p>
            </div>
            <div>
              <WhatsApp />
              <a href="tel:+918861241984" className="contact-number">
                +91 8861 241984 <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="public-footer wrap">
        <div>
          <Brand />
          <p>Ready for the next way to shop.</p>
        </div>
        <div className="footer-links">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/guides">Guides</Link>
        </div>
        <Credit />
      </footer>
      <WhatsApp floating />
    </div>
  );
}
export function PublicPage({ type }: { type: string }) {
  const guides = type === "guides";
  return (
    <div className="landing">
      <header className="public-nav">
        <div className="wrap nav-inner">
          <Brand />
          <Link to="/login" className="btn primary">
            Try the demo <ArrowRight size={16} />
          </Link>
        </div>
      </header>
      <main className="wrap public-document">
        <span className="eyebrow">Sajja / {type}</span>
        <h1>
          {guides
            ? "A clearer catalog, one step at a time."
            : type === "privacy"
              ? "Your catalog. Your responsibility."
              : type === "terms"
                ? "Terms of use."
                : "This shelf is empty."}
        </h1>
        {guides ? (
          <div className="guide-grid">
            {workflow.map((w, i) => (
              <Link to={"/#film"} key={w.title} className="guide-card">
                <w.icon size={24} />
                <h3>{w.title}</h3>
                <p>{w.text}</p>
                <span className="text-link">
                  Explore the walkthrough <ArrowUpRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        ) : type === "privacy" ? (
          <>
            <h2>Demo and workspace data</h2>
            <p>
              Sajja stores account details, catalog imports, accepted changes
              and activity in its managed application database. Fictional demo
              products are used to demonstrate the catalog workflow.
            </p>
            <h2>Product facts and integrations</h2>
            <p>
              Shopping-agent tests and store API adapters are simulated. No
              payment details are collected. Do not upload sensitive personal
              information to product catalogs.
            </p>
            <h2>Your choices</h2>
            <p>
              Contact the workspace owner to request access to, export or
              deletion of your workspace records. For questions, use the
              WhatsApp contact below.
            </p>
          </>
        ) : type === "terms" ? (
          <>
            <h2>Using the demo</h2>
            <p>
              The demo is for evaluating Sajja’s catalog workflow. Its stores
              and products are fictional. Changes to shared demo records can be
              visible to other demo users.
            </p>
            <h2>Review before publishing</h2>
            <p>
              You remain responsible for product accuracy and applicable
              declarations. Review suggestions and publisher feed requirements
              before submitting any catalog file. Sajja does not guarantee
              inclusion by a shopping assistant.
            </p>
            <h2>No checkout or payments</h2>
            <p>
              Sajja does not process payments. Simulated synchronization does
              not change a real Shopify or WooCommerce store.
            </p>
          </>
        ) : (
          <>
            <p>
              We couldn’t find this page. Let’s get you back to the right place.
            </p>
            <Link className="btn primary" to="/">
              Back to Sajja <ArrowRight size={16} />
            </Link>
          </>
        )}
      </main>
      <footer className="public-footer wrap">
        <Brand />
        <Credit />
      </footer>
      <WhatsApp floating />
    </div>
  );
}
