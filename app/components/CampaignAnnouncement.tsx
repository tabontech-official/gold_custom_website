import {useEffect, useState} from 'react';
import {isCampaignValid, type PromotionalCampaign} from '~/lib/promotionalCampaign';

export function CampaignAnnouncement({campaign}: {campaign: PromotionalCampaign | null | undefined}) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!campaign) return;
    setNow(Date.now());
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [campaign?.id]);
  if (!campaign?.announcement || !isCampaignValid(campaign, now ?? undefined)) return null;
  const remaining = Math.max(0, Date.parse(campaign.end) - (now ?? Date.parse(campaign.start)));
  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor((remaining / 3_600_000) % 24);
  const minutes = Math.floor((remaining / 60_000) % 60);
  const seconds = Math.floor((remaining / 1_000) % 60);
  const units = [
    {value: days, label: 'Days'},
    {value: hours, label: 'Hours'},
    {value: minutes, label: 'Minutes'},
    {value: seconds, label: 'Seconds'},
  ];
  return (
    <div className="campaign-announcement" aria-label="Current promotion">
      <div className="campaign-announcement-inner">
        <span className="campaign-announcement-eyebrow">Limited-time event</span>
        <span className="campaign-announcement-text">{campaign.announcement}</span>
        {now !== null && <div className="campaign-announcement-countdown" role="timer" aria-label={`Offer ends in ${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds`}>
          <span className="campaign-announcement-ends">Ends in</span>
          {units.map(({value, label}) => (
            <span className="campaign-time-unit" key={label}>
              <strong>{String(value).padStart(2, '0')}</strong>
              <small>{label}</small>
            </span>
          ))}
        </div>}
      </div>
    </div>
  );
}
<div>
  <p>
    there were some homepage container issues and 
  </p>
</div>