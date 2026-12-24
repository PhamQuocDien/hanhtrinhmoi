'use strict';
const Subscription = require('../models/Subscription');

const PLANS = Object.freeze([
  {
    id: 'free', name: 'Free', priceLabel: '0đ', billingLabel: 'Miễn phí',
    description: 'Bắt đầu học, theo dõi tiến độ và thực hành nền tảng.',
    entitlements: { maxActiveCourses: 3, aiDailyLimit: 5, certificates: 1 },
    features: ['Truy cập lộ trình học cơ bản', 'Tối đa 3 khóa CNTT đang học', 'HTM Brain: 5 lượt/ngày', '1 chứng chỉ kỹ năng', 'Phòng thực hành mạng và Linux cơ bản']
  },
  {
    id: 'go', name: 'Go', priceLabel: 'Sắp công bố', billingLabel: 'Gói nâng cao',
    description: 'Học nhiều môn hơn và nhận hỗ trợ thường xuyên.',
    entitlements: { maxActiveCourses: 10, aiDailyLimit: 30, certificates: 10 },
    features: ['Tối đa 10 khóa CNTT đang học', 'HTM Brain: 30 lượt/ngày', 'Tối đa 10 chứng chỉ kỹ năng', 'Lưu và xem phân tích tiến độ', 'Truy cập các phòng thực hành chuyên ngành']
  },
  {
    id: 'pro', name: 'Pro', priceLabel: 'Sắp công bố', billingLabel: 'Gói chuyên sâu',
    description: 'Dành cho lộ trình học chuyên sâu và luyện tập cường độ cao.',
    entitlements: { maxActiveCourses: 1000, aiDailyLimit: 100, certificates: 1000 },
    features: ['Tối đa 1.000 khóa đang học', 'HTM Brain: 100 lượt/ngày', 'Tối đa 1.000 chứng chỉ kỹ năng', 'Phân tích điểm yếu và lộ trình cá nhân', 'Đầy đủ phòng lab chuyên ngành']
  }
]);

function planById(planId) { return PLANS.find((item) => item.id === planId) || PLANS[0]; }

async function getSubscriptionForUser(userId) {
  if (!userId) throw new Error('SUBSCRIPTION_USER_REQUIRED');
  const subscription = await Subscription.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { plan: 'free', status: 'active', startsAt: new Date(), requestStatus: 'none' } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  if (subscription.expiresAt && subscription.expiresAt <= new Date() && subscription.plan !== 'free') {
    subscription.plan = 'free';
    subscription.status = 'expired';
    subscription.expiresAt = null;
    subscription.requestStatus = 'none';
    subscription.requestedPlan = null;
    await subscription.save();
  }
  return subscription;
}

function publicSubscription(subscription) {
  const plan = planById(subscription?.plan);
  return {
    planId: plan.id, planName: plan.name, status: subscription?.status || 'active',
    startsAt: subscription?.startsAt || null, expiresAt: subscription?.expiresAt || null,
    requestedPlan: subscription?.requestedPlan || null,
    requestStatus: subscription?.requestStatus || 'none',
    requestedAt: subscription?.requestedAt || null,
    aiRequestsToday: Number(subscription?.aiRequestsToday || 0),
    aiDailyLimit: plan.entitlements.aiDailyLimit,
    maxActiveCourses: plan.entitlements.maxActiveCourses,
    certificateLimit: plan.entitlements.certificates,
    features: plan.features
  };
}

async function consumeAiRequest(userId) {
  const subscription = await getSubscriptionForUser(userId);
  const plan = planById(subscription.plan);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  if (subscription.aiUsageDay !== today) {
    await Subscription.updateOne({ _id: subscription._id, aiUsageDay: { $ne: today } }, { $set: { aiUsageDay: today, aiRequestsToday: 0 } });
  }
  const updated = await Subscription.findOneAndUpdate(
    { _id: subscription._id, aiUsageDay: today, aiRequestsToday: { $lt: plan.entitlements.aiDailyLimit } },
    { $inc: { aiRequestsToday: 1 } },
    { new: true }
  ).select('aiRequestsToday').lean();
  if (!updated) return { allowed: false, limit: plan.entitlements.aiDailyLimit, used: plan.entitlements.aiDailyLimit, plan: plan.id };
  return { allowed: true, limit: plan.entitlements.aiDailyLimit, used: updated.aiRequestsToday, plan: plan.id };
}

module.exports = { PLANS, planById, getSubscriptionForUser, publicSubscription, consumeAiRequest };
