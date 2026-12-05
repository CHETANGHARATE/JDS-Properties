<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('jds:send-followup-reminders')->dailyAt('09:00');
