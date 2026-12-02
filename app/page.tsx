import HeroSlider from "@/components/HeroSlider";
import Reviews from "@/components/Reviews";
import Bestsellers from "@/components/Bestsellers";
import CustomersCounter from "@/components/CustomersCounter";
import WellnessGuide from "@/components/WellnessGuide";
import BrandStory from "@/components/BrandStory";

export default function Home() {
  return (
    <>
      <HeroSlider />
      <Reviews />
      <Bestsellers />
      <CustomersCounter />
      <WellnessGuide />
      <BrandStory />
    </>
  );
}
