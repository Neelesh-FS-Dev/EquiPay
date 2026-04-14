import React, { useMemo, memo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, {
  Circle,
  Text as SvgText,
  Defs,
  Marker,
  Path,
  Rect,
} from 'react-native-svg';
import Animated, { FadeIn } from 'react-native-reanimated';
import { colors, spacing, borderRadius, typography } from '../theme';
import { GraphNode, GraphEdge, User } from '../types';

interface GraphViewProps {
  members: User[];
  edges: GraphEdge[];
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRAPH_SIZE = SCREEN_WIDTH - 48;
const NODE_RADIUS = 28;
const CENTER_X = GRAPH_SIZE / 2;
const CENTER_Y = GRAPH_SIZE / 2;
const ORBIT_RADIUS = GRAPH_SIZE / 2 - 50;

export const GraphView = memo(({ members, edges }: GraphViewProps) => {
  const nodes: GraphNode[] = useMemo(() => {
    return members.map((member, i) => {
      const angle = (2 * Math.PI * i) / members.length - Math.PI / 2;
      return {
        id: member.id,
        name: member.name,
        x: CENTER_X + ORBIT_RADIUS * Math.cos(angle),
        y: CENTER_Y + ORBIT_RADIUS * Math.sin(angle),
        color: member.avatar_color,
      };
    });
  }, [members]);

  const nodeMap = useMemo(() => {
    const map = new Map<string, GraphNode>();
    for (const node of nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [nodes]);

  const netEdges = useMemo(() => {
    const pairs = new Map<
      string,
      { from: string; to: string; amount: number }
    >();
    for (const e of edges) {
      const key = [e.from, e.to].sort().join('|');
      const existing = pairs.get(key);
      if (!existing) {
        pairs.set(key, { from: e.from, to: e.to, amount: e.amount });
        continue;
      }
      if (existing.from === e.from) {
        existing.amount += e.amount;
      } else {
        existing.amount -= e.amount;
      }
    }
    const result: GraphEdge[] = [];
    for (const p of pairs.values()) {
      if (p.amount === 0) {
        continue;
      }
      if (p.amount > 0) {
        result.push({ from: p.from, to: p.to, amount: p.amount });
      } else {
        result.push({ from: p.to, to: p.from, amount: -p.amount });
      }
    }
    return result;
  }, [edges]);

  const maxEdgeAmount = useMemo(() => {
    if (netEdges.length === 0) {
      return 1;
    }
    return Math.max(...netEdges.map(e => e.amount));
  }, [netEdges]);

  if (members.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No members to display</Text>
      </View>
    );
  }

  return (
    <Animated.View entering={FadeIn.duration(600)} style={styles.container}>
      <Svg width={GRAPH_SIZE} height={GRAPH_SIZE}>
        <Defs>
          <Marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <Path d="M0,0 L0,7 L10,3.5 Z" fill={colors.primary} />
          </Marker>
        </Defs>

        {netEdges.map((edge, i) => {
          const fromNode = nodeMap.get(edge.from);
          const toNode = nodeMap.get(edge.to);
          if (!fromNode || !toNode) {
            return null;
          }

          const dx = toNode.x - fromNode.x;
          const dy = toNode.y - fromNode.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;
          const nx = -uy;
          const ny = ux;

          const sx = fromNode.x + ux * NODE_RADIUS;
          const sy = fromNode.y + uy * NODE_RADIUS;
          const ex = toNode.x - ux * NODE_RADIUS;
          const ey = toNode.y - uy * NODE_RADIUS;

          const labelX = (sx + ex) / 2 + nx * 14;
          const labelY = (sy + ey) / 2 + ny * 14;

          const strokeWidth = 1.5 + 2 * (edge.amount / maxEdgeAmount);

          const label = `₹${edge.amount.toLocaleString('en-IN')}`;
          const labelWidth = label.length * 7 + 12;
          const labelHeight = 18;

          return (
            <React.Fragment key={`edge-${i}`}>
              <Path
                d={`M ${sx} ${sy} L ${ex} ${ey}`}
                stroke={colors.primary}
                strokeWidth={strokeWidth}
                fill="none"
                opacity={0.85}
                markerEnd="url(#arrowhead)"
              />
              <Rect
                x={labelX - labelWidth / 2}
                y={labelY - labelHeight / 2}
                width={labelWidth}
                height={labelHeight}
                rx={9}
                ry={9}
                fill={colors.background}
                stroke={colors.primary}
                strokeWidth={1}
                opacity={0.98}
              />
              <SvgText
                x={labelX}
                y={labelY + 4.5}
                fill={colors.textPrimary}
                fontSize="12"
                fontWeight="700"
                textAnchor="middle"
              >
                {label}
              </SvgText>
            </React.Fragment>
          );
        })}

        {nodes.map(node => (
          <React.Fragment key={node.id}>
            <Circle
              cx={node.x}
              cy={node.y}
              r={NODE_RADIUS}
              fill={node.color}
              opacity={0.9}
            />
            <SvgText
              x={node.x}
              y={node.y + 4}
              fill={colors.white}
              fontSize="12"
              fontWeight="700"
              textAnchor="middle"
            >
              {node.name.length > 5
                ? node.name.substring(0, 5) + '…'
                : node.name}
            </SvgText>
          </React.Fragment>
        ))}
      </Svg>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  empty: {
    padding: spacing.xxxl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
  },
});
