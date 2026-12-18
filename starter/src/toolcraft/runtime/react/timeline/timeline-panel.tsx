'use client';

import * as React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PanelHoverSurface } from '@/toolcraft/ui/components/panel/internal-panel-hover';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react';

import type {
  ToolcraftPanelState,
  ToolcraftState,
  ToolcraftTimelineKeyframeEasing,
  ToolcraftTimelineKeyframeGroup,
} from '../../state/types';
import { isTimelineReadyForPlayback } from '../../state/timeline-readiness';
import {
  clampToolcraftTimelineDurationSeconds,
  getToolcraftTimelineKeyframeId,
} from '../../state/timeline-values';
import {
  getTimelineEventTargetElement,
  isEditableTimelineEventTarget,
  isTimelineInteractiveElement,
} from './timeline-event-targets';
import { TimelineExpandedContent } from './timeline-expanded-content';
import { findTimelineKeyframe } from './timeline-keyframes';
import {
  TimelinePanelHeader,
  TimelinePanelMask,
} from './timeline-panel-header';
import {
  timelinePanelExpandedWidthPx,
  useTimelinePanelResponsiveLayout,
} from './timeline-panel-responsive-layout';
import {
  timelineKeyframeRowHeightPx,
  timelinePanelExpandCollapseTransition,
} from './timeline-panel-layout';
import { useTimelineClock, useTimelineScrubber } from './timeline-playback-hooks';
import { PanelContainer } from '../panel-host/panel-host';
import { useToolcraftPanelBinding } from '../panel-host/use-toolcraft-panel-binding';
import type { PanelPlacement, PanelStateChange } from '../panel-host/panel-host-types';
import { useToolcraftStore } from '../app-shell/toolcraft-store-context';
import {
  useToolcraftCommittedSelector,
  useToolcraftDependencySelector,
} from '../app-shell/toolcraft-selectors';
import { useToolcraftDispatch } from '../app-shell/use-toolcraft';

type TimelinePanelProps = {
  className?: string;
  defaultExpanded?: boolean;
  framed?: boolean;
  onPanelStateChange?: PanelStateChange;
  panelPlacement?: PanelPlacement;
  panelState?: ToolcraftPanelState;
  variant?: 'compact' | 'extended';
};

function cn(...classNames: Array<string | false | null | undefined>): string {
  return classNames.filter(Boolean).join(' ');
}

const timelinePanelCollapsedSize = { height: 36 } as const;
const timelinePanelCompactWidthPx = 36;
const timelinePanelCollapsedWidthPx = 256;
const timelinePanelSurfaceBorderHeightPx = 2;
const timelinePanelHeaderHeightPx = 36;
const timelineExpandedRulerHeightPx = 36;
const timelineEmptyStateHeightPx = timelineKeyframeRowHeightPx;
const maxVisibleTimelineKeyframeRows = 8;
const timelineKeyframeListMaxHeightPx =
  maxVisibleTimelineKeyframeRows * timelineKeyframeRowHeightPx;
const timelinePanelResizeTransition = {
  duration: 0.16,
  ease: [0.22, 1, 0.36, 1],
} as const;
const playbackDependencies = [{ kind: 'playback' }] as const;
const selectSchema = (state: ToolcraftState) => state.schema;
const selectMediaAssets = (state: ToolcraftState) => state.mediaAssets;
const selectCommittedTimeline = (state: ToolcraftState) => state.timeline;
const selectCurrentTimeSeconds = (state: ToolcraftState) =>
  state.timeline.currentTimeSeconds;

function getTimelinePanelExpandedSize(keyframeGroups: readonly ToolcraftTimelineKeyframeGroup[]): {
  height: number;
  width: number;
} {
  const rowCount = keyframeGroups.length;
  const rowAreaHeight =
    rowCount > 0
      ? Math.min(rowCount * timelineKeyframeRowHeightPx, timelineKeyframeListMaxHeightPx)
      : timelineEmptyStateHeightPx;

  return {
    height:
      timelinePanelSurfaceBorderHeightPx +
      timelinePanelHeaderHeightPx +
      timelineExpandedRulerHeightPx +
      rowAreaHeight,
    width: timelinePanelExpandedWidthPx,
  };
}

// Follow an existing size spring, not a second clock. Capture both coordinates
// again on reversal or a change of destination (row count or side collision).
function usePanelTravel({
  size,
  targetSize,
  target,
  expanded,
  reduced,
  fallbackProgress,
}: {
  size: MotionValue<number>;
  targetSize: number;
  target: number;
  expanded: boolean;
  reduced: boolean;
  fallbackProgress?: MotionValue<number>;
}): MotionValue<number> {
  const value = useMotionValue(target);
  const wasExpanded = useRef(expanded);
  const travel = useRef<(() => void) | null>(null);

  React.useLayoutEffect(() => {
    const toggling = wasExpanded.current !== expanded || travel.current !== null;
    wasExpanded.current = expanded;
    const followProgress = fallbackProgress && size.get() === targetSize;
    const source = followProgress ? fallbackProgress : size;
    const from = source.get();
    const distance = (followProgress ? Number(expanded) : targetSize) - from;

    // Initial layout, drag and ordinary resizes should track their targets directly.
    if (!toggling || reduced || distance === 0) {
      travel.current = null;
      value.jump(target);
      return;
    }

    const initial = value.get();
    let stopFollowing: (() => void) | undefined;
    const update = (): void => {
      const fraction = Math.max(0, Math.min(1, (source.get() - from) / distance));
      value.set(initial + (target - initial) * fraction);
      if (fraction === 1) {
        travel.current = null;
        stopFollowing?.();
      }
    };
    travel.current = update;
    if (followProgress) {
      stopFollowing = source.on('change', update);
      return stopFollowing;
    }
  }, [expanded, fallbackProgress, reduced, size, target, targetSize, value]);

  useMotionValueEvent(size, 'change', () => travel.current?.());
  return value;
}

export function TimelinePanel({
  className,
  defaultExpanded = false,
  framed = true,
  onPanelStateChange,
  panelPlacement,
  panelState,
  variant = 'extended',
}: TimelinePanelProps): React.JSX.Element | null {
  const dispatch = useToolcraftDispatch();
  const reduceMotion = useReducedMotion() === true;
  const panelBinding = useToolcraftPanelBinding({
    onPanelStateChange,
    panelId: 'timeline',
    panelState,
  });
  const resolvedPanelState = panelBinding.panelState;
  const store = useToolcraftStore();
  const schema = useToolcraftCommittedSelector(selectSchema);
  const mediaAssets = useToolcraftCommittedSelector(selectMediaAssets);
  const timeline = useToolcraftCommittedSelector(selectCommittedTimeline);
  const currentTimeSeconds = useToolcraftDependencySelector(
    selectCurrentTimeSeconds,
    Object.is,
    playbackDependencies,
  );

  if (!schema.panels.timeline) {
    return null;
  }

  const keyframesEnabled = schema.assembly.capabilities.includes('timeline.keyframes');
  const playbackReady = isTimelineReadyForPlayback(schema, mediaAssets);

  const {
    durationSeconds,
    expanded,
    isLooping,
    isPlaying,
    keyframeGroups,
    selectedKeyframeId,
  } = timeline;
  const [defaultExpandedPending, setDefaultExpandedPending] = useState(defaultExpanded);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const displayedIsPlaying = playbackReady && isPlaying;
  const isCompact = variant === 'compact';
  const isExpanded = !isCompact && keyframesEnabled && (expanded || defaultExpandedPending);
  const expandedPanelSize = getTimelinePanelExpandedSize(keyframeGroups);
  const previousIsExpandedRef = useRef(isExpanded);
  const isExpandCollapseTransition = previousIsExpandedRef.current !== isExpanded;
  const timelinePanelTransition = isExpandCollapseTransition
    ? timelinePanelExpandCollapseTransition
    : timelinePanelResizeTransition;

  useEffect(() => {
    previousIsExpandedRef.current = isExpanded;
  }, [isExpanded]);
  useEffect(() => {
    if (playbackReady) {
      return;
    }

    if (currentTimeSeconds !== 0) {
      dispatch({ currentTimeSeconds: 0, type: 'timeline.setCurrentTime' });
    }

    if (isPlaying) {
      dispatch({ isPlaying: false, type: 'timeline.setPlaying' });
    }
  }, [currentTimeSeconds, dispatch, isPlaying, playbackReady]);
  useEffect(() => {
    if (!defaultExpanded || !keyframesEnabled) {
      return;
    }

    dispatch({ expanded: true, type: 'timeline.setExpanded' });
    setDefaultExpandedPending(false);
  }, [defaultExpanded, dispatch, keyframesEnabled]);

  const setCurrentTimeSeconds = useCallback(
    (nextValue: React.SetStateAction<number>): void => {
      const currentTime = store.getState().timeline.currentTimeSeconds;
      const resolvedValue =
        typeof nextValue === 'function'
          ? nextValue(currentTime)
          : nextValue;

      store.dispatchTransient({
        currentTimeSeconds: resolvedValue,
        type: 'timeline.setCurrentTime',
      });
    },
    [store],
  );
  const commitCurrentTimeSeconds = useCallback((): void => {
    store.commitTransient('playback');
  }, [store]);
  const getCurrentTimeSeconds = useCallback(
    (): number => store.getState().timeline.currentTimeSeconds,
    [store],
  );
  const setIsPlaying = useCallback(
    (nextValue: React.SetStateAction<boolean>): void => {
      const currentIsPlaying = store.getState().timeline.isPlaying;
      const resolvedValue =
        typeof nextValue === 'function' ? nextValue(currentIsPlaying) : nextValue;

      dispatch({ isPlaying: resolvedValue, type: 'timeline.setPlaying' });
    },
    [dispatch, store],
  );
  const setSelectedKeyframeId = useCallback(
    (keyframeId: string | null): void => {
      dispatch({ keyframeId, type: 'timeline.selectKeyframe' });
    },
    [dispatch],
  );
  const scrubber = useTimelineScrubber({
    commitCurrentTimeSeconds,
    currentTimeSeconds,
    disabled: !playbackReady,
    durationSeconds,
    setCurrentTimeSeconds,
    setIsPlaying,
  });
  const deleteKeyframe = useCallback(
    (keyframeId: string): void => {
      dispatch({ keyframeId, type: 'timeline.deleteKeyframe' });
    },
    [dispatch],
  );
  const moveKeyframe = useCallback(
    (keyframeId: string, nextTimeSeconds: number): string | null => {
      const targetKeyframe = findTimelineKeyframe(keyframeGroups, keyframeId);

      if (!targetKeyframe) {
        return null;
      }

      const nextSelectedKeyframeId = getToolcraftTimelineKeyframeId(
        targetKeyframe.controlId,
        nextTimeSeconds,
      );

      dispatch({
        keyframeId,
        timeSeconds: nextTimeSeconds,
        type: 'timeline.moveKeyframe',
      });

      return nextSelectedKeyframeId;
    },
    [dispatch, keyframeGroups],
  );

  useTimelineClock({
    durationSeconds,
    getCurrentTimeSeconds,
    isHoverPaused,
    isLooping,
    isPlaying: displayedIsPlaying,
    isScrubbing: scrubber.isScrubbing,
    setCurrentTimeSeconds,
    setIsPlaying,
  });

  useEffect(() => {
    if (!selectedKeyframeId || typeof document === 'undefined') {
      return;
    }

    const handleDocumentKeyDown = (event: KeyboardEvent): void => {
      if (
        event.defaultPrevented ||
        (event.key !== 'Delete' && event.key !== 'Backspace' && event.key !== 'Escape') ||
        isEditableTimelineEventTarget(event.target)
      ) {
        return;
      }

      event.preventDefault();

      if (event.key === 'Escape') {
        setSelectedKeyframeId(null);
        return;
      }

      deleteKeyframe(selectedKeyframeId);
    };

    document.addEventListener('keydown', handleDocumentKeyDown);

    return () => {
      document.removeEventListener('keydown', handleDocumentKeyDown);
    };
  }, [deleteKeyframe, selectedKeyframeId]);

  useEffect(() => {
    if (!selectedKeyframeId || typeof document === 'undefined') {
      return;
    }

    const handleDocumentPointerDown = (event: PointerEvent): void => {
      const targetElement = getTimelineEventTargetElement(event.target);
      const clickedKeyframe = targetElement?.closest('[data-slot="timeline-keyframe"]');
      const clickedEasingPopover = targetElement?.closest(
        '[data-timeline-keyframe-easing-popover]',
      );
      const clickedTimelinePanel = targetElement?.closest('[data-slot="timeline-panel"]');
      const clickedTimelineInteractiveElement =
        clickedTimelinePanel && isTimelineInteractiveElement(event.target);

      if (!clickedKeyframe && !clickedEasingPopover && !clickedTimelineInteractiveElement) {
        setSelectedKeyframeId(null);
      }
    };

    document.addEventListener('pointerdown', handleDocumentPointerDown, { capture: true });

    return () => {
      document.removeEventListener('pointerdown', handleDocumentPointerDown, { capture: true });
    };
  }, [selectedKeyframeId]);

  const commitDurationValue = (nextValue: string): void => {
    const nextDuration = clampToolcraftTimelineDurationSeconds(Number.parseFloat(nextValue));

    dispatch({ durationSeconds: nextDuration, type: 'timeline.setDuration' });
  };
  const deleteControlKeyframes = (controlId: string): void => {
    dispatch({ controlId, type: 'timeline.deleteControlKeyframes' });
  };
  const changeKeyframeEasing = (
    keyframeId: string,
    nextEasing: ToolcraftTimelineKeyframeEasing,
  ): void => {
    dispatch({ easing: nextEasing, keyframeId, type: 'timeline.changeKeyframeEasing' });
  };
  const resolvedPanelPlacement = panelPlacement ?? (framed ? 'frame' : 'surface');
  const shouldConstrainToContainer = resolvedPanelPlacement === 'surface';
  const { panelRef: timelineSurfaceRef, responsiveLayout } = useTimelinePanelResponsiveLayout(
    isExpanded && !shouldConstrainToContainer,
  );
  const expandedLayout = shouldConstrainToContainer ? null : responsiveLayout;
  const unconstrainedTimelinePanelWidth = isCompact
    ? timelinePanelCompactWidthPx
    : isExpanded
    ? expandedPanelSize.width
    : timelinePanelCollapsedWidthPx;
  const timelinePanelWidth =
    isExpanded && expandedLayout !== null
      ? Math.min(unconstrainedTimelinePanelWidth, expandedLayout.width)
      : unconstrainedTimelinePanelWidth;
  const timelinePanelOffsetX =
    isExpanded && expandedLayout !== null ? expandedLayout.offsetX : 0;
  const targetHeight = isExpanded ? expandedPanelSize.height : timelinePanelCollapsedSize.height;
  const height = useMotionValue(targetHeight);
  const width = useMotionValue(timelinePanelWidth);
  React.useLayoutEffect(() => {
    if (reduceMotion) {
      height.jump(targetHeight);
      width.jump(timelinePanelWidth);
    }
  }, [height, reduceMotion, targetHeight, timelinePanelWidth, width]);

  const expansionProgress = usePanelTravel({
    size: height,
    targetSize: targetHeight,
    target: Number(isExpanded),
    expanded: isExpanded,
    reduced: reduceMotion,
  });
  const offset = usePanelTravel({
    size: width,
    targetSize: timelinePanelWidth,
    target: timelinePanelOffsetX,
    expanded: isExpanded,
    reduced: reduceMotion,
    fallbackProgress: shouldConstrainToContainer ? undefined : expansionProgress,
  });

  const progressOpacity = useTransform(expansionProgress, [0, 0.3], [1, 0]);
  const collapsedOpacity = reduceMotion ? Number(!isExpanded) : progressOpacity;
  const transform = useTransform(offset, (x) => `translateX(${x}px)`);

  // Matching calc() terms let Motion interpolate to the smaller of the surface
  // and the expanded panel, instead of spending part of the spring above the cap.
  const surfaceWidth = isExpanded
    ? `calc(0px + min(100%, ${timelinePanelWidth}px))`
    : `calc(${timelinePanelWidth}px + min(0%, 0px))`;
  const timelinePanelAnimation = {
    height: targetHeight,
    ...(shouldConstrainToContainer
      ? { maxWidth: surfaceWidth }
      : { width: timelinePanelWidth }),
  };

  const timelinePanelLayoutStyle = reduceMotion
    ? {
        ...timelinePanelAnimation,
        transform: shouldConstrainToContainer ? undefined : `translateX(${timelinePanelOffsetX}px)`,
      }
    : { height, ...(!shouldConstrainToContainer && { width, transform }) };

  const timelineSurface = (
    <motion.div
      animate={reduceMotion ? undefined : timelinePanelAnimation}
      className={cn(
        'pointer-events-auto origin-top',
        shouldConstrainToContainer ? 'w-full' : 'max-w-full',
        !framed && className,
      )}
      data-expanded-height={isExpanded ? expandedPanelSize.height : undefined}
      data-responsive-width={
        timelinePanelWidth < unconstrainedTimelinePanelWidth ? timelinePanelWidth : undefined
      }
      data-responsive-offset-x={timelinePanelOffsetX !== 0 ? timelinePanelOffsetX : undefined}
      data-hover-paused={isHoverPaused ? 'true' : 'false'}
      data-playback-ready={playbackReady ? 'true' : 'false'}
      data-scrubbing={scrubber.isScrubbing ? 'true' : 'false'}
      data-slot="timeline-panel"
      data-timeline-panel-variant={variant}
      data-toolcraft-timeline-panel-variant={variant}
      initial={false}
      ref={timelineSurfaceRef}
      style={timelinePanelLayoutStyle}
      transition={timelinePanelTransition}
    >
      <PanelHoverSurface
        className={cn(
          'group/timeline-panel-surface relative flex h-full w-full flex-col rounded-t-lg rounded-b-lg',
          isExpanded ? 'overflow-hidden' : 'overflow-visible',
          isCompact && 'p-1',
        )}
        data-panel-id="timeline"
        onPointerEnter={() => setIsHoverPaused(true)}
        onPointerLeave={(event) => {
          const nextTarget = event.relatedTarget;

          if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) {
            return;
          }

          setIsHoverPaused(false);
        }}
      >
        {!isCompact ? (
          <TimelinePanelMask
            opacity={collapsedOpacity}
            currentTimeSeconds={currentTimeSeconds}
            durationSeconds={durationSeconds}
            isHandleVisible={isHoverPaused || scrubber.isScrubbing}
          />
        ) : null}
        <TimelinePanelHeader
          collapsedOpacity={collapsedOpacity}
          canExpand={keyframesEnabled}
          expansionProgress={expansionProgress}
          reduceMotion={reduceMotion}
          currentTimeSeconds={currentTimeSeconds}
          durationSeconds={durationSeconds}
          isExpanded={isExpanded}
          isLooping={isLooping}
          isPlaying={displayedIsPlaying}
          isScrubbing={scrubber.isScrubbing}
          playbackReady={playbackReady}
          onDurationCommit={commitDurationValue}
          onScrubKeyDown={scrubber.handleScrubKeyDown}
          onScrubLostPointerCapture={scrubber.handleScrubLostPointerCapture}
          onScrubPointerDown={scrubber.handleScrubPointerDown}
          onScrubPointerMove={scrubber.handleScrubPointerMove}
          onScrubPointerUp={scrubber.handleScrubPointerUp}
          onToggleExpanded={() => {
            setDefaultExpandedPending(false);
            dispatch({ expanded: !isExpanded, type: 'timeline.setExpanded' });
          }}
          onToggleLoop={() => dispatch({ type: 'timeline.toggleLoop' })}
          onTogglePlayback={() => {
            setIsHoverPaused(false);
            if (displayedIsPlaying) {
              setIsPlaying(false);
              return;
            }

            dispatch({ type: 'timeline.togglePlayback' });
          }}
          stripRef={scrubber.stripRef}
          variant={variant}
        />
        <AnimatePresence initial={false}>
          {isExpanded ? (
            <TimelineExpandedContent
              reduceMotion={reduceMotion}
              currentTimeSeconds={currentTimeSeconds}
              durationSeconds={durationSeconds}
              isScrubbing={scrubber.isScrubbing}
              keyframeGroups={keyframeGroups}
              onChangeKeyframeEasing={changeKeyframeEasing}
              onDeleteControlKeyframes={deleteControlKeyframes}
              onDeleteKeyframe={deleteKeyframe}
              onKeyframeDragStart={() => setIsPlaying(false)}
              onKeyDown={scrubber.handleScrubKeyDown}
              onLostPointerCapture={scrubber.handleScrubLostPointerCapture}
              onMoveKeyframe={moveKeyframe}
              onPointerDown={scrubber.handleScrubPointerDown}
              onPointerMove={scrubber.handleScrubPointerMove}
              onPointerUp={scrubber.handleScrubPointerUp}
              onSelectedKeyframeChange={setSelectedKeyframeId}
              selectedKeyframeId={selectedKeyframeId}
              stripRef={scrubber.stripRef}
            />
          ) : null}
        </AnimatePresence>
      </PanelHoverSurface>
    </motion.div>
  );

  const panel = (
    <PanelContainer
      onPanelStateChange={panelBinding.onPanelStateChange}
      panelState={resolvedPanelState}
      panelType="timeline"
      placement={resolvedPanelPlacement}
    >
      {timelineSurface}
    </PanelContainer>
  );

  return resolvedPanelState.hidden ? (
    <div data-toolcraft-timeline-panel-hidden="true" hidden>
      {panel}
    </div>
  ) : (
    panel
  );
}

export { TimelinePanel as KeyframesPanel };
