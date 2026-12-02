import HeroSlider from "@/components/HeroSlider";
import Bestsellers from "@/components/Bestsellers";
import CustomersCounter from "@/components/CustomersCounter";
import BrandStory from "@/components/BrandStory";

export default function Home() {
  return (
    <>
      {/* Half-screen hero with the product grid directly under it */}
      <HeroSlider />
      <Bestsellers />
      <CustomersCounter />
      <BrandStory />
    </>
  );
}
