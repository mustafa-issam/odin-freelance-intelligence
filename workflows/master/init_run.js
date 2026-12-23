// v2.0: trigger 'email' (from ODIN - EMAIL ALERTS) runs quiet like the 2-hour scan.
// Changed lines vs v1.x:
//   if (j.trigger === 'email') trig = 'email';
//   const quiet = trig === 'schedule_2h' || trig === 'email';
