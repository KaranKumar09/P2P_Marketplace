import Image from "next/image";
import { Icon } from "@iconify/react";

const PrevNextButton = ({ type, show, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`absolute bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl border-0 top-1/2 transform -translate-y-1/2 transition-all duration-300 rounded-full flex items-center justify-center z-10 ${
        type === "prev" ? "left-2 sm:left-4" : "right-2 sm:right-4"
      } ${show ? "opacity-100 visible" : "opacity-0 invisible"}`}
      style={{
        width: "40px",
        height: "40px",
      }}
      aria-label={type === "prev" ? "Previous image" : "Next image"}>
      {
        type === "prev" ? (
          <Icon icon="mingcute:left-fill" width={24} className="text-white" />
        ) : (
          <Icon icon="mingcute:right-fill" width={24} className="text-white" />
        )
      }
    </button>
  );
};

export default function ImageCarousel({ images, activeImageIndex, setActiveImageIndex }) {
  const handlePrevClick = () => {
    if (activeImageIndex > 0) {
      setActiveImageIndex(activeImageIndex - 1);
    }
  };
  
  const handleNextClick = () => {
    if (activeImageIndex < images.length - 1) {
      setActiveImageIndex(activeImageIndex + 1);
    }
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-gray-100 dark:bg-slate-700">
      <div className="relative overflow-hidden aspect-square sm:aspect-video lg:aspect-square">
        <div
          className="flex transition-transform duration-300 ease-in-out h-full"
          style={{
            transform: `translateX(-${activeImageIndex * 100}%)`
          }}>
          {
            images.map((image, index) => (
              <div
                key={index}
                className="w-full h-full flex-shrink-0">
                <Image
                  src={ "https://wsrv.nl?url=" + image + "&w=800&h=800&fit=cover&a=attention" }
                  alt={`Image ${index + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  height={800}
                  width={800}
                  priority={index === 0}
                />
              </div>
            ))
          }
        </div>
      </div>
      <PrevNextButton type="prev" show={activeImageIndex > 0} onClick={handlePrevClick} />
      <PrevNextButton type="next" show={activeImageIndex < images.length - 1} onClick={handleNextClick} />
      
      {/* Image Indicators */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveImageIndex(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === activeImageIndex
                ? "bg-primary w-6"
                : "bg-white/50 hover:bg-white/70 w-2"
            }`}
            aria-label={`Go to image ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}