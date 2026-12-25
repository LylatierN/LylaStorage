import Link from "next/link";
import Footer from "@/components/Footer";
import { CalendarArt, CheckInArt, MyTableArt, NotesArt, OpenhouseArt, QRArt } from "./_home/art";
import "./_home/home.css";

// `look` picks the card's colours in home.css.
const projects = [
  {
    slug: "rtnotes",
    title: "RTnotes",
    description: "A markdown editor that renders as you type.",
    look: "notes",
    Art: NotesArt,
  },
  {
    slug: "qrmaker",
    title: "QR Maker",
    description: "Turn links, Wi-Fi and more into a QR code in your colours.",
    look: "qr",
    Art: QRArt,
  },
  {
    slug: "openhouse",
    title: "KU Open House",
    description: "Remote-controlled slides for KU Engineering's open house.",
    look: "openhouse",
    Art: OpenhouseArt,
  },
  {
    slug: "mytable",
    title: "MyTable",
    description: "Lay out your week of classes and save it as an image.",
    look: "mytable",
    Art: MyTableArt,
  },
  {
    slug: "kucalendar",
    title: "KU Calendar",
    description: "KU's academic calendar for your program, year and campus.",
    look: "calendar",
    Art: CalendarArt,
  },
  {
    slug: "lmtcheckin",
    title: "LMT Check-in",
    description: "QR check-in for a student camp. See how it works and try a scan.",
    look: "checkin",
    Art: CheckInArt,
  },
];

export default function Home() {
  return (
    <div className="home">
      <header className="home-header">
        <div>
          <h1 className="font-display">LyLatier</h1>
          <p>A collection of small projects of a small developer.</p>
        </div>
        <nav>
          <Link href="/resume">Resume</Link>
          <Link href="/contact">Contact me</Link>
        </nav>
      </header>

      <main>
        <ul className="home-cards">
          {projects.map(({ slug, title, description, look, Art }) => (
            <li key={slug}>
              <Link href={`/${slug}`} className={`home-card home-card-${look}`}>
                <div className="home-card-text">
                  <h2 className="font-display">{title}</h2>
                  <p>{description}</p>
                </div>
                <Art />
              </Link>
            </li>
          ))}
        </ul>
      </main>

      <Footer />
    </div>
  );
}
