import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import gsap from "gsap";

import { TimeSegment } from "./types";
import TimelinePoint from "./TimelinePoint";
import TimelineSlide from "./TimelineSlide";

type Props = {
  segments: TimeSegment[];
};

const TimelineBlock: React.FC<Props> = ({ segments }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);
  const [rotation, setRotation] = useState(0);

  const [displayedYearStart, setDisplayedYearStart] = useState<number>(0);
  const [displayedYearEnd, setDisplayedYearEnd] = useState<number>(0);

  const pointsContainerRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const rotationRef = useRef(0);
  const id = useId();

  const isBeginningArrows = activeIndex === 0;
  const isEndArrows = activeIndex === segments.length - 1;

  const n = Math.max(2, Math.min(6, segments.length));
  const circleSize = 536;
  const radius = circleSize / 2 - 40;
  const center = circleSize / 2;
  const activeTargetAngle = -60;

  const points = useMemo(() => {
    const offset = n === 6 ? 60 : 0;
    return Array.from({ length: n }).map((_, i) => ({
      angle: (360 / n) * i - offset,
    }));
  }, [n]);

  const rotateTo = (idx: number) => {
    const targetAngle = points[idx].angle;
    const delta = activeTargetAngle - targetAngle;
    rotationRef.current = delta;

    if (pointsContainerRef.current) {
      gsap.to(pointsContainerRef.current, {
        rotation: delta,
        duration: 0.8,
        ease: "power3.inOut",
        onComplete: () => setRotation(delta),
      });
    }
    setActiveIndex(idx);
  };

  const handlePrev = () => rotateTo((activeIndex - 1 + segments.length) % segments.length);
  const handleNext = () => rotateTo((activeIndex + 1) % segments.length);

  useEffect(() => {
    if (segments.length > 0) setActiveIndex(0);
  }, [segments]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!labelRef.current) return;
      gsap.fromTo(
        labelRef.current,
        { opacity: 0, x: 30 },
        { opacity: 1, x: 0, duration: 0.9, ease: "power2.out" }
      );
    }, labelRef);
    return () => ctx.revert();
  }, [activeIndex]);

  useEffect(() => {
    if (!segments[activeIndex]) return;

    const targetStart = parseInt(segments[activeIndex].yearStart);
    const targetEnd = parseInt(segments[activeIndex].yearEnd ?? segments[activeIndex].yearStart);

    gsap.to(
      { val: displayedYearStart },
      {
        val: targetStart,
        duration: 0.8,
        ease: "power2.out",
        onUpdate: function () {
          setDisplayedYearStart(Math.round(this.targets()[0].val));
        },
      }
    );

    gsap.to(
      { val: displayedYearEnd },
      {
        val: targetEnd,
        duration: 0.8,
        ease: "power2.out",
        onUpdate: function () {
          setDisplayedYearEnd(Math.round(this.targets()[0].val));
        },
      }
    );
  }, [activeIndex]);

  useEffect(() => {
    if (segments.length > 0) {
      const start = parseInt(segments[0].yearStart);
      const end = segments[0].yearEnd ? parseInt(segments[0].yearEnd) : start;
      setDisplayedYearStart(start);
      setDisplayedYearEnd(end);
    }
  }, [segments]);

  return (
    <div className="timeline-block" id={`timeline-${id}`}>
      <div className="timeline-background" aria-hidden="true">
        <div className="side-line left"></div>
        <div className="side-line right"></div>
      </div>

      <div className="timeline-inner">
        <div className="timeline-title">
          <div className="accent" />
          <h2 className="title">Исторические даты</h2>
        </div>

        <div className="timeline-main">
          <div className="circle-wrap">
            <div className="big-number left">{displayedYearStart}</div>
            <div className="big-number right">{displayedYearEnd}</div>

            <div className="circle" aria-hidden>
              <svg viewBox="0 0 200 200" preserveAspectRatio="none">
                <circle cx="100" cy="100" r="85" fill="none" stroke="#E8EDF6" strokeWidth="1.5" />
              </svg>
            </div>

            <div className="points" ref={pointsContainerRef} style={{ transformOrigin: "50% 50%" }}>
              {points.map((pos, idx) => {
                const angleRad = (pos.angle * Math.PI) / 180;
                const x = center + radius * Math.cos(angleRad);
                const y = center + radius * Math.sin(angleRad);

                return (
                  <TimelinePoint
                    key={idx}
                    idx={idx}
                    x={x}
                    y={y}
                    isActive={idx === activeIndex}
                    isHovered={hoveredIndex === idx}
                    rotation={rotationRef.current}
                    onClick={() => rotateTo(idx)}
                    onHover={() => setHoveredIndex(idx)}
                    onLeave={() => setHoveredIndex(null)}
                  />
                );
              })}
            </div>

            <div className="top-label" ref={labelRef} key={activeIndex}>
              {segments[activeIndex].name}
            </div>
          </div>

          <div className="controls-row">
            <div className="pager">
              0{activeIndex + 1}/{segments.length.toString().padStart(2, "0")}
            </div>
            <div className="arrows">
              <button className="circle-btn" onClick={handlePrev} disabled={isBeginningArrows}>
                &lt;
              </button>
              <button className="circle-btn" onClick={handleNext} disabled={isEndArrows}>
                &gt;
              </button>
            </div>
          </div>

          <div className="slides-area">
            <Swiper
              spaceBetween={80}
              slidesPerView={3}
              navigation={{
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev',
              }}
              modules={[Navigation]}>
              {segments[activeIndex].events.map((e, i) => (
                <SwiperSlide key={i}>
                  <TimelineSlide event={e} year={segments[activeIndex].yearStart} />
                </SwiperSlide>
              ))}
            </Swiper>
            <div className={`swiper-button-prev ${isBeginning ? "swiper-button-disabled" : ""}`}></div>
            <div className={`swiper-button-next ${isEnd ? "swiper-button-disabled" : ""}`}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineBlock;

