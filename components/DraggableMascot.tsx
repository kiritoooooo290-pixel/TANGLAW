"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useProgress } from "@/components/ProgressProvider";

type Position = {
  left: number;
  top: number;
};

type DragStart = Position & {
  pointerId: number;
  clientX: number;
  clientY: number;
};

function clampPosition(left: number, top: number, width: number, height: number): Position {
  const maxLeft = Math.max(0, window.innerWidth - width);
  const maxTop = Math.max(0, window.innerHeight - height);
  const minTop = Math.min(maxTop, window.innerHeight * 0.65);

  return {
    left: Math.min(maxLeft, Math.max(0, left)),
    top: Math.min(maxTop, Math.max(minTop, top)),
  };
}

export function DraggableMascot({
  companion = "pixel-cat",
}: {
  companion?: "pixel-cat" | "rainbow-rider";
}) {
  const { user } = useProgress();
  const savedPreferences = user?.user_metadata.profile_preferences;
  const isEquipped = companion === "pixel-cat"
    ? !(
      typeof savedPreferences === "object"
      && savedPreferences !== null
      && "showMascot" in savedPreferences
      && savedPreferences.showMascot === false
    )
    : (
      typeof savedPreferences === "object"
      && savedPreferences !== null
      && "showKirby" in savedPreferences
      && savedPreferences.showKirby === true
    );
  const imageSrc = companion === "pixel-cat" ? "/pixel-cat.gif" : "/rainbow-star.gif";
  const companionName = companion === "pixel-cat" ? "pixel cat" : "rainbow rider";
  const imageHeight = companion === "pixel-cat" ? 277 : 364;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dragStartRef = useRef<DragStart | null>(null);
  const [position, setPosition] = useState<Position | null>(null);

  useEffect(() => {
    if (!isEquipped) return;
    const button = buttonRef.current;
    if (!button) return;

    const rect = button.getBoundingClientRect();
    const verticalOffset = companion === "rainbow-rider" ? rect.height + 16 : 0;
    setPosition(clampPosition(
      16,
      window.innerHeight - rect.height - 16 - verticalOffset,
      rect.width,
      rect.height,
    ));

    const constrainPosition = () => {
      const currentButton = buttonRef.current;
      if (!currentButton) return;
      const bounds = currentButton.getBoundingClientRect();
      setPosition((current) => current && clampPosition(current.left, current.top, bounds.width, bounds.height));
    };

    window.addEventListener("resize", constrainPosition);
    return () => window.removeEventListener("resize", constrainPosition);
  }, [companion, isEquipped]);

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const currentPosition = position ?? clampPosition(rect.left, rect.top, rect.width, rect.height);
    dragStartRef.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
      ...currentPosition,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const dragStart = dragStartRef.current;
    if (!dragStart || dragStart.pointerId !== event.pointerId) return;

    const rect = event.currentTarget.getBoundingClientRect();
    setPosition(clampPosition(
      dragStart.left + event.clientX - dragStart.clientX,
      dragStart.top + event.clientY - dragStart.clientY,
      rect.width,
      rect.height,
    ));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const deltas: Record<string, Position> = {
      ArrowDown: { left: 0, top: 20 },
      ArrowLeft: { left: -20, top: 0 },
      ArrowRight: { left: 20, top: 0 },
      ArrowUp: { left: 0, top: -20 },
    };
    const delta = deltas[event.key];
    if (!delta) return;

    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const currentPosition = position ?? clampPosition(rect.left, rect.top, rect.width, rect.height);
    setPosition(clampPosition(
      currentPosition.left + delta.left,
      currentPosition.top + delta.top,
      rect.width,
      rect.height,
    ));
  };

  if (!user || !isEquipped) return null;

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={`Move the animated ${companionName} with a pointer or arrow keys`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => {
        dragStartRef.current = null;
      }}
      onPointerCancel={() => {
        dragStartRef.current = null;
      }}
      onKeyDown={handleKeyDown}
      style={position ? { left: position.left, top: position.top } : undefined}
      className={`fixed z-[50] ${companion === "rainbow-rider" ? "w-[12rem] sm:w-[13.7rem]" : "w-[15.75rem] sm:w-72"} touch-none cursor-grab select-none bg-transparent p-0 active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${position ? "" : companion === "rainbow-rider" ? "bottom-36 left-4" : "bottom-4 left-4"}`}
    >
      <Image
        src={imageSrc}
        alt=""
        aria-hidden="true"
        width={498}
        height={imageHeight}
        unoptimized
        draggable={false}
        className="pointer-events-none h-auto w-full"
      />
    </button>
  );
}
