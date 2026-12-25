#include <vector>

bool Touching(Box a, Box b) {
    return a.x < b.x + b.w && b.x < a.x + a.w &&
           a.y < b.y + b.h && b.y < a.y + a.h;
}

// Moves sideways first, then up or down, and stops at every wall.
void MoveBox(Box& box, float dx, float dy, const std::vector<Box>& walls) {
    box.x += dx;
    for (const Box& wall : walls)
        if (Touching(box, wall)) box.x = dx > 0 ? wall.x - box.w : wall.x + wall.w;
    box.y += dy;
    for (const Box& wall : walls)
        if (Touching(box, wall)) box.y = dy > 0 ? wall.y - box.h : wall.y + wall.h;
}
