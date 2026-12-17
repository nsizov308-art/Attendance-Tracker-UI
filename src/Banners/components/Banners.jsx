import AdModal from "./AdModal";
import AttendanceFeed from "./AttendanceFeed";
import Aquarium from "./Aquarium";
import morning from "../assets/morning.webp";

export default function Banners({ page }) {
  return (
    <>
      <AdModal key={page} />
      <AttendanceFeed />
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
