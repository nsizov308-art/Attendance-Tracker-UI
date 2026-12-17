import AdModal from "./AdModal";
import AttendanceFeed from "./AttendanceFeed";
import Aquarium from "./Aquarium";
import Support from "./Support";
import morning from "../assets/morning.webp";
import "./Banners.css";

export default function Banners({ page }) {
  return (
    <>
      <AdModal key={page} />
      <Support />
      <AttendanceFeed />
      <a
        className="rgb-banner"
        href="https://stud.sssu.ru/webapp/#/"
        target="_blank"
        rel="noopener noreferrer"
      >
        СКАЧАТЬ ГТА 6 ОНЛАЙН
      </a>
      <div className="aquarium-column">
        <Aquarium />
        <img
          src={morning}
          alt="Кто рано встаёт, тот один в онлайне"
          width="736"
          height="552"
        />
      </div>
    </>
  );
}
