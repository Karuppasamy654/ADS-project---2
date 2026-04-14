#include "Graph.h"

Graph::Graph() {
}

void Graph::addProduct(int productId) {
    if (findNode(productId)) {
        return;
    }
    GraphNode node;
    node.productId = productId;
    nodes.push_back(node);
}

GraphNode* Graph::findNode(int productId) {
    for (std::size_t i = 0; i < nodes.size(); ++i) {
        if (nodes[i].productId == productId) {
            return &nodes[i];
        }
    }
    return nullptr;
}

const GraphNode* Graph::findNode(int productId) const {
    for (std::size_t i = 0; i < nodes.size(); ++i) {
        if (nodes[i].productId == productId) {
            return &nodes[i];
        }
    }
    return nullptr;
}

void Graph::addEdge(int fromId, int toId, double weight) {
    GraphNode* source = findNode(fromId);
    if (!source) {
        addProduct(fromId);
        source = findNode(fromId);
    }
    GraphNode* target = findNode(toId);
    if (!target) {
        addProduct(toId);
    }
    bool updated = false;
    for (std::size_t i = 0; i < source->edges.size(); ++i) {
        if (source->edges[i].targetId == toId) {
            source->edges[i].weight += weight;
            updated = true;
            break;
        }
    }
    if (!updated) {
        Edge edge;
        edge.targetId = toId;
        edge.weight = weight;
        source->edges.push_back(edge);
    }
}

DynamicArray<int> Graph::topRelated(int productId, int k) const {
    DynamicArray<int> result;
    DynamicArray<Edge> topEdges = topRelatedEdges(productId, k);
    for (std::size_t i = 0; i < topEdges.size(); ++i) {
        result.push_back(topEdges[i].targetId);
    }
    return result;
}

DynamicArray<Edge> Graph::topRelatedEdges(int productId, int k) const {
    DynamicArray<Edge> result;
    const GraphNode* source = findNode(productId);
    if (!source) {
        return result;
    }
    DynamicArray<Edge> copy;
    for (std::size_t i = 0; i < source->edges.size(); ++i) {
        copy.push_back(source->edges[i]);
    }
    for (int i = 0; i < k && i < static_cast<int>(copy.size()); ++i) {
        int bestIndex = i;
        for (int j = i + 1; j < static_cast<int>(copy.size()); ++j) {
            if (copy[j].weight > copy[bestIndex].weight) {
                bestIndex = j;
            }
        }
        if (bestIndex != i) {
            Edge temp = copy[i];
            copy[i] = copy[bestIndex];
            copy[bestIndex] = temp;
        }
        result.push_back(copy[i]);
    }
    return result;
}
