// 直播监控检测规划：把「是否允许联网检测」收口成可测试的纯函数。
// 关键约束：detectionEnabled=false 时只允许返回本次运行已经缓存的旧结果，
// 绝不能对没有缓存的房间发起任何网络请求。
function planLiveCheck(detectionEnabled, rooms, cache) {
  const list = Array.isArray(rooms) ? rooms : [];
  const cached = cache && typeof cache.get === 'function' ? cache : new Map();
  return list.map((room) => {
    const hit = room ? cached.get(room.id) : null;
    return {
      room,
      cached: hit || null,
      shouldFetch: !!(detectionEnabled && room && !hit),
    };
  });
}

function toCachedResult(room, hit) {
  return {
    id: room.id,
    online: !!(hit && hit.online),
    viewers: hit && typeof hit.viewers === 'number' ? hit.viewers : null,
    title: (hit && hit.title) || '',
    error: '',
  };
}

module.exports = { planLiveCheck, toCachedResult };