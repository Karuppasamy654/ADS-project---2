#pragma once
#include "Containers.h"
#include <vector>

struct Edge {
    int targetId;
    double weight;
};

struct GraphNode {
    int productId;
    DynamicArray<Edge> edges;
};

class Graph {
public:
    Graph();
    void addProduct(int productId);
    void addEdge(int fromId, int toId, double weight);
    DynamicArray<int> topRelated(int productId, int k) const;
    DynamicArray<Edge> topRelatedEdges(int productId, int k) const;

private:
    DynamicArray<GraphNode> nodes;
    GraphNode* findNode(int productId);
    const GraphNode* findNode(int productId) const;
};
